/**
 * Build-time Mermaid Flowchart -> Accessible Theme-Reactive Inline SVG Renderer
 * Zero external CDN dependencies, zero client JS, zero CLS.
 * Supports `flowchart TD` / `flowchart LR`, nodes (`ID["Label"]` or `ID[Label]`),
 * directed edges (`A --> B` or `A -->|"Label"| B`), and stacked `subgraph` containers
 * (including edges targeting subgraph IDs).
 */
import fs from 'node:fs';
import path from 'node:path';

function esc(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function decodeHtmlEntities(s) {
  return s
    .replace(/&#x([0-9a-fA-F]+);/g, (_, hex) => String.fromCodePoint(parseInt(hex, 16)))
    .replace(/&#([0-9]+);/g, (_, dec) => String.fromCodePoint(parseInt(dec, 10)))
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&');
}

function wrapText(text, maxChars) {
  const words = text.split(/\s+/).filter(Boolean);
  const lines = [];
  let cur = '';
  for (const w of words) {
    if (!cur) cur = w;
    else if (cur.length + 1 + w.length <= maxChars) cur += ' ' + w;
    else { lines.push(cur); cur = w; }
  }
  if (cur) lines.push(cur);
  return lines.length ? lines : [text];
}

function parseNodeToken(tok) {
  const s = tok.trim();
  let m = s.match(/^([A-Za-z0-9_]+)\s*\["([^"]*)"\]$/);
  if (m) return { id: m[1], label: m[2] };
  m = s.match(/^([A-Za-z0-9_]+)\s*\[([^\]]*)\]$/);
  if (m) return { id: m[1], label: m[2].replace(/^"|"$/g, '') };
  m = s.match(/^([A-Za-z0-9_]+)$/);
  if (m) return { id: m[1], label: null };
  return null;
}

export function parseMermaidFlowchart(code) {
  const rawLines = code.split(/\r?\n/).map(l => l.trim()).filter(l => l && !l.startsWith('%%'));
  if (!rawLines.length) return null;
  const header = rawLines[0].match(/^(?:flowchart|graph)\s+(TD|TB|LR|RL)$/i);
  if (!header) return null;
  const dir = header[1].toUpperCase() === 'LR' || header[1].toUpperCase() === 'RL' ? 'LR' : 'TD';

  const nodes = new Map();
  const edges = [];
  const subgraphs = [];
  const sgIds = new Set();
  let currentSg = null;

  // First pass: collect subgraph IDs so edges referencing subgraph IDs don't spawn bogus nodes
  for (const line of rawLines.slice(1)) {
    const sgM = line.match(/^subgraph\s+([A-Za-z0-9_]+)\s*(?:\["([^"]*)"\]|\[([^\]]*)\])?/i);
    if (sgM) sgIds.add(sgM[1]);
  }

  const ensureNode = (tok) => {
    const parsed = parseNodeToken(tok);
    if (!parsed) return null;
    if (!parsed.label && sgIds.has(parsed.id)) return parsed.id;
    if (!nodes.has(parsed.id)) {
      nodes.set(parsed.id, { id: parsed.id, label: parsed.label || parsed.id, subgraph: currentSg ? currentSg.id : null });
    } else if (parsed.label) {
      nodes.get(parsed.id).label = parsed.label;
    }
    const n = nodes.get(parsed.id);
    if (currentSg && !n.subgraph) n.subgraph = currentSg.id;
    if (currentSg && !currentSg.nodeIds.includes(parsed.id)) currentSg.nodeIds.push(parsed.id);
    return parsed.id;
  };

  for (let i = 1; i < rawLines.length; i++) {
    const line = rawLines[i];
    if (/^subgraph\b/i.test(line)) {
      const sgM = line.match(/^subgraph\s+([A-Za-z0-9_]+)\s*(?:\["([^"]*)"\]|\[([^\]]*)\])?/i);
      const id = sgM ? sgM[1] : `sg_${subgraphs.length}`;
      const title = sgM ? (sgM[2] || sgM[3] || id) : id;
      currentSg = { id, title, nodeIds: [] };
      subgraphs.push(currentSg);
      continue;
    }
    if (/^end$/i.test(line)) { currentSg = null; continue; }
    const edgeM = line.match(/^(.+?)\s*-->\s*(?:\|(?:"([^"]*)"|([^|]*))\|\s*)?(.+)$/);
    if (edgeM) {
      const from = ensureNode(edgeM[1]);
      const label = (edgeM[2] ?? edgeM[3] ?? '').trim();
      const to = ensureNode(edgeM[4]);
      if (from && to) edges.push({ from, to, label });
      continue;
    }
    ensureNode(line);
  }

  if (nodes.size === 0) return null;
  return { dir, nodes: Array.from(nodes.values()), edges, subgraphs, sgIds };
}

function sizeNodes(nodes, dir) {
  const charW = 7.4;
  const lineH = 18;
  const padX = 18;
  const padY = 12;
  const maxWrap = dir === 'LR' ? 22 : 34;
  for (const n of nodes) {
    n.lines = wrapText(n.label, maxWrap);
    const maxLen = Math.max(...n.lines.map(l => l.length), 8);
    n.w = Math.max(120, Math.round(maxLen * charW + padX * 2));
    n.h = Math.max(44, Math.round(n.lines.length * lineH + padY * 2));
  }
  return lineH;
}

function renderSubgraphDiagram(graph, uid) {
  const { nodes, edges, subgraphs } = graph;
  const nodeMap = new Map(nodes.map(n => [n.id, n]));
  const sgMap = new Map(subgraphs.map(s => [s.id, s]));
  const lineH = sizeNodes(nodes, 'TD');

  const pad = 24;
  const sgPadX = 22;
  const sgPadTop = 40;
  const sgPadBot = 18;
  const gapX = 24;
  const sgGapY = 44;

  // Compute each subgraph's inner width & height (horizontal row of nodes per subgraph)
  const looseNodes = nodes.filter(n => !n.subgraph);
  let maxInnerW = 0;
  for (const sg of subgraphs) {
    const sgNodes = sg.nodeIds.map(id => nodeMap.get(id)).filter(Boolean);
    const rowW = sgNodes.reduce((s, n) => s + n.w, 0) + Math.max(0, sgNodes.length - 1) * gapX;
    const titleW = Math.ceil(sg.title.length * 7.2 + 24);
    sg.innerW = Math.max(rowW, titleW);
    sg.boxW = sg.innerW + sgPadX * 2;
    sg.boxH = sgPadTop + Math.max(...sgNodes.map(n => n.h), 44) + sgPadBot;
    if (sg.boxW > maxInnerW) maxInnerW = sg.boxW;
  }

  const totalW = maxInnerW + pad * 2;
  let curY = pad;
  for (const sg of subgraphs) {
    sg.boxW = maxInnerW;
    sg.x = pad;
    sg.y = curY;
    const sgNodes = sg.nodeIds.map(id => nodeMap.get(id)).filter(Boolean);
    const rowW = sgNodes.reduce((s, n) => s + n.w, 0) + Math.max(0, sgNodes.length - 1) * gapX;
    let nx = sg.x + (sg.boxW - rowW) / 2;
    const nyBase = sg.y + sgPadTop;
    for (const n of sgNodes) {
      n.x = Math.round(nx);
      n.y = Math.round(nyBase);
      nx += n.w + gapX;
    }
    curY += sg.boxH + sgGapY;
  }

  // Place any external nodes (e.g. J[Vulkan / OpenCL Driver]) in a row below the last subgraph
  if (looseNodes.length) {
    const rowW = looseNodes.reduce((s, n) => s + n.w, 0) + Math.max(0, looseNodes.length - 1) * gapX;
    let nx = (totalW - rowW) / 2;
    for (const n of looseNodes) {
      n.x = Math.round(nx);
      n.y = Math.round(curY);
      nx += n.w + gapX;
    }
    curY += Math.max(...looseNodes.map(n => n.h)) + pad;
  } else {
    curY -= sgGapY - pad;
  }
  const totalH = Math.round(curY);

  const markerId = `mf-arrow-${uid}`;
  const out = [
    `<figure class="mermaid-chart-container" role="img" aria-label="${esc('Architecture diagram: ' + subgraphs.map(s => s.title).join(' to '))}">`,
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${totalW} ${totalH}" width="${totalW}" height="${totalH}" class="mermaid-svg" style="height:auto;display:block;font-family:var(--font-sans,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif);">`,
    `<defs><marker id="${markerId}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M 0 1 L 10 5 L 0 9 z" style="fill:var(--color-accent,#f59e0b);"/></marker></defs>`
  ];

  // Subgraph boxes
  for (const sg of subgraphs) {
    out.push(
      `<g class="mermaid-subgraph">`,
      `<rect x="${sg.x}" y="${sg.y}" width="${sg.boxW}" height="${sg.boxH}" rx="12" style="fill:var(--color-bg-surface-subtle,rgba(255,255,255,0.03));stroke:var(--color-border-strong,#555);stroke-width:1.25;stroke-dasharray:5 4;"/>`,
      `<text x="${sg.x + 14}" y="${sg.y + 22}" font-size="12" font-weight="700" style="fill:var(--color-text-secondary,#94a3b8);letter-spacing:0.02em;">${esc(sg.title)}</text>`,
      `</g>`
    );
  }

  // Edges (resolve subgraph endpoints to box edges; skip cramped intra-row arrows handled horizontally)
  const rectOf = (id) => {
    if (sgMap.has(id)) {
      const s = sgMap.get(id);
      return { x: s.x, y: s.y, w: s.boxW, h: s.boxH };
    }
    return nodeMap.get(id);
  };

  for (const e of edges) {
    const a = rectOf(e.from);
    const b = rectOf(e.to);
    if (!a || !b) continue;
    let x1, y1, x2, y2, cx1, cy1, cx2, cy2;
    const sameRow = Math.abs((a.y + a.h / 2) - (b.y + b.h / 2)) < 20;
    if (sameRow) {
      const skipsNode = nodes.some(n =>
        n.id !== e.from && n.id !== e.to &&
        Math.abs((n.y + n.h / 2) - (a.y + a.h / 2)) < 20 &&
        n.x > Math.min(a.x, b.x) && n.x < Math.max(a.x, b.x)
      );
      if (skipsNode) {
        x1 = a.x + a.w / 2; y1 = a.y + a.h;
        x2 = b.x + b.w / 2; y2 = b.y + b.h + 2;
        const arcY = Math.max(a.y + a.h, b.y + b.h) + 18;
        cx1 = x1; cy1 = arcY; cx2 = x2; cy2 = arcY;
      } else {
        x1 = a.x + a.w; y1 = a.y + a.h / 2;
        x2 = b.x - 2; y2 = b.y + b.h / 2;
        const mx = (x1 + x2) / 2;
        cx1 = mx; cy1 = y1; cx2 = mx; cy2 = y2;
      }
    } else {
      x1 = a.x + a.w / 2; y1 = a.y + a.h;
      x2 = b.x + b.w / 2; y2 = b.y - 2;
      const my = (y1 + y2) / 2;
      cx1 = x1; cy1 = my; cx2 = x2; cy2 = my;
    }
    const d = `M ${x1.toFixed(1)} ${y1.toFixed(1)} C ${cx1.toFixed(1)} ${cy1.toFixed(1)}, ${cx2.toFixed(1)} ${cy2.toFixed(1)}, ${x2.toFixed(1)} ${y2.toFixed(1)}`;
    out.push(`<path d="${d}" fill="none" style="stroke:var(--color-accent,#f59e0b);stroke-width:1.75;opacity:0.9;" marker-end="url(#${markerId})"/>`);
    if (e.label) {
      const lx = (x1 + x2) / 2;
      const ly = (y1 + y2) / 2;
      const lw = Math.max(40, Math.round(e.label.length * 6.8 + 14));
      out.push(
        `<rect x="${(lx - lw / 2).toFixed(1)}" y="${(ly - 10).toFixed(1)}" width="${lw}" height="20" rx="5" style="fill:var(--color-bg-surface-elevated,#18181b);stroke:var(--color-border-subtle,#333);stroke-width:1;"/>`,
        `<text x="${lx.toFixed(1)}" y="${(ly + 4).toFixed(1)}" text-anchor="middle" font-size="11" font-weight="600" style="fill:var(--color-text-secondary,#cbd5e1);">${esc(e.label)}</text>`
      );
    }
  }

  // Nodes
  for (const n of nodes) {
    out.push(
      `<g class="mermaid-node">`,
      `<rect x="${n.x}" y="${n.y}" width="${n.w}" height="${n.h}" rx="9" style="fill:var(--color-bg-surface,#1c1a17);stroke:var(--color-accent-border,rgba(251,191,36,0.5));stroke-width:1.5;"/>`
    );
    const startY = n.y + (n.h - n.lines.length * lineH) / 2 + 13;
    n.lines.forEach((line, i) => {
      out.push(`<text x="${n.x + n.w / 2}" y="${(startY + i * lineH).toFixed(1)}" text-anchor="middle" font-size="12.5" font-weight="500" style="fill:var(--color-text-primary,#f8fafc);">${esc(line)}</text>`);
    });
    out.push(`</g>`);
  }

  out.push(`</svg></figure>`);
  return out.join('');
}

function layoutAndRender(graph, uid) {
  if (graph.subgraphs.length > 0) return renderSubgraphDiagram(graph, uid);

  const { dir, nodes, edges } = graph;
  const nodeMap = new Map(nodes.map(n => [n.id, n]));
  const lineH = sizeNodes(nodes, dir);

  const level = new Map(nodes.map(n => [n.id, 0]));
  for (let iter = 0; iter < nodes.length + 2; iter++) {
    let changed = false;
    for (const e of edges) {
      const next = (level.get(e.from) || 0) + 1;
      if (next > (level.get(e.to) || 0) && next <= nodes.length) {
        level.set(e.to, next);
        changed = true;
      }
    }
    if (!changed) break;
  }

  const layers = new Map();
  let maxLayer = 0;
  for (const n of nodes) {
    const l = level.get(n.id) || 0;
    if (l > maxLayer) maxLayer = l;
    if (!layers.has(l)) layers.set(l, []);
    layers.get(l).push(n);
  }

  const outerPad = 24;
  const gapCross = 28;
  const hasEdgeLabels = edges.some(e => e.label);
  const gapMain = (dir === 'LR' ? 76 : 62) + (hasEdgeLabels ? (dir === 'LR' ? 28 : 16) : 0);

  let totalW = 0;
  let totalH = 0;

  if (dir === 'TD') {
    const layerMeta = [];
    let maxRowW = 0;
    for (let l = 0; l <= maxLayer; l++) {
      const row = layers.get(l) || [];
      const rowW = row.reduce((s, n) => s + n.w, 0) + Math.max(0, row.length - 1) * gapCross;
      const rowH = row.length ? Math.max(...row.map(n => n.h)) : 0;
      layerMeta.push({ row, rowW, rowH });
      if (rowW > maxRowW) maxRowW = rowW;
    }
    totalW = maxRowW + outerPad * 2;
    let curY = outerPad;
    for (const m of layerMeta) {
      let curX = (totalW - m.rowW) / 2;
      for (const n of m.row) {
        n.x = Math.round(curX);
        n.y = Math.round(curY + (m.rowH - n.h) / 2);
        curX += n.w + gapCross;
      }
      curY += m.rowH + gapMain;
    }
    totalH = Math.round(curY - gapMain + outerPad);
  } else {
    const layerMeta = [];
    let maxColH = 0;
    for (let l = 0; l <= maxLayer; l++) {
      const col = layers.get(l) || [];
      const colH = col.reduce((s, n) => s + n.h, 0) + Math.max(0, col.length - 1) * gapCross;
      const colW = col.length ? Math.max(...col.map(n => n.w)) : 0;
      layerMeta.push({ col, colW, colH });
      if (colH > maxColH) maxColH = colH;
    }
    totalH = maxColH + outerPad * 2;
    let curX = outerPad;
    for (const m of layerMeta) {
      let curY = (totalH - m.colH) / 2;
      for (const n of m.col) {
        n.x = Math.round(curX + (m.colW - n.w) / 2);
        n.y = Math.round(curY);
        curY += n.h + gapCross;
      }
      curX += m.colW + gapMain;
    }
    totalW = Math.round(curX - gapMain + outerPad);
  }

  const markerId = `mf-arrow-${uid}`;
  const titleText = nodes.slice(0, 3).map(n => n.label).join(' -> ');
  const out = [
    `<figure class="mermaid-chart-container" role="img" aria-label="${esc('Architecture diagram: ' + titleText)}">`,
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${totalW} ${totalH}" width="${totalW}" height="${totalH}" class="mermaid-svg" style="height:auto;display:block;font-family:var(--font-sans,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif);">`,
    `<defs><marker id="${markerId}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M 0 1 L 10 5 L 0 9 z" style="fill:var(--color-accent,#f59e0b);"/></marker></defs>`
  ];

  // Edges
  for (const e of edges) {
    const a = nodeMap.get(e.from);
    const b = nodeMap.get(e.to);
    if (!a || !b) continue;
    let x1, y1, x2, y2, cx1, cy1, cx2, cy2;
    if (dir === 'TD') {
      x1 = a.x + a.w / 2; y1 = a.y + a.h;
      x2 = b.x + b.w / 2; y2 = b.y - 2;
      const midY = (y1 + y2) / 2;
      cx1 = x1; cy1 = midY; cx2 = x2; cy2 = midY;
    } else {
      x1 = a.x + a.w; y1 = a.y + a.h / 2;
      x2 = b.x - 2; y2 = b.y + b.h / 2;
      const midX = (x1 + x2) / 2;
      cx1 = midX; cy1 = y1; cx2 = midX; cy2 = y2;
    }
    const d = `M ${x1.toFixed(1)} ${y1.toFixed(1)} C ${cx1.toFixed(1)} ${cy1.toFixed(1)}, ${cx2.toFixed(1)} ${cy2.toFixed(1)}, ${x2.toFixed(1)} ${y2.toFixed(1)}`;
    out.push(`<path d="${d}" fill="none" style="stroke:var(--color-accent,#f59e0b);stroke-width:1.75;opacity:0.9;" marker-end="url(#${markerId})"/>`);
    if (e.label) {
      const lx = (x1 + x2) / 2;
      const ly = (y1 + y2) / 2;
      const lw = Math.max(40, Math.round(e.label.length * 6.5 + 14));
      out.push(
        `<rect x="${(lx - lw / 2).toFixed(1)}" y="${(ly - 10).toFixed(1)}" width="${lw}" height="20" rx="5" style="fill:var(--color-bg-surface-elevated,#18181b);stroke:var(--color-border-subtle,#333);stroke-width:1;"/>`,
        `<text x="${lx.toFixed(1)}" y="${(ly + 4).toFixed(1)}" text-anchor="middle" font-size="11" font-weight="600" style="fill:var(--color-text-secondary,#cbd5e1);">${esc(e.label)}</text>`
      );
    }
  }

  // Nodes
  for (const n of nodes) {
    out.push(
      `<g class="mermaid-node">`,
      `<rect x="${n.x}" y="${n.y}" width="${n.w}" height="${n.h}" rx="9" style="fill:var(--color-bg-surface,#1c1a17);stroke:var(--color-accent-border,rgba(251,191,36,0.5));stroke-width:1.5;"/>`
    );
    const startY = n.y + (n.h - n.lines.length * lineH) / 2 + 13;
    n.lines.forEach((line, i) => {
      out.push(`<text x="${n.x + n.w / 2}" y="${(startY + i * lineH).toFixed(1)}" text-anchor="middle" font-size="12.5" font-weight="500" style="fill:var(--color-text-primary,#f8fafc);">${esc(line)}</text>`);
    });
    out.push(`</g>`);
  }

  out.push(`</svg></figure>`);
  return out.join('');
}

export function transformMermaidInHtmlDir(distDir) {
  let count = 0;
  function walk(dir) {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const p = path.join(dir, entry.name);
      if (entry.isDirectory()) walk(p);
      else if (entry.name.endsWith('.html')) {
        const html = fs.readFileSync(p, 'utf-8');
        if (!html.includes('data-language="mermaid"')) continue;
        let idx = 0;
        const next = html.replace(/<pre[^>]*data-language="mermaid"[^>]*>([\s\S]*?)<\/pre>/g, (match, inner) => {
          const text = decodeHtmlEntities(inner.replace(/<[^>]+>/g, '')).trim();
          const parsed = parseMermaidFlowchart(text);
          if (!parsed) return match;
          count++;
          idx++;
          const slug = path.basename(path.dirname(p)).replace(/[^a-z0-9]/gi, '').slice(0, 10) || 'p';
          return layoutAndRender(parsed, `${slug}${idx}`);
        });
        if (next !== html) fs.writeFileSync(p, next, 'utf-8');
      }
    }
  }
  walk(distDir);
  return count;
}
