/**
 * Build-time Mermaid Flowchart -> Accessible Theme-Reactive Inline SVG Renderer
 * Zero external CDN dependencies, zero client JS, zero CLS.
 * Supports `flowchart TD` / `flowchart LR`, nodes (`ID["Label"]` or `ID[Label]`),
 * directed edges (`A --> B` or `A -->|"Label"| B`), and `subgraph ID ["Title"] ... end`.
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

function wrapText(text, maxChars) {
  const words = text.split(/\s+/).filter(Boolean);
  const lines = [];
  let cur = '';
  for (const w of words) {
    if (!cur) {
      cur = w;
    } else if (cur.length + 1 + w.length <= maxChars) {
      cur += ' ' + w;
    } else {
      lines.push(cur);
      cur = w;
    }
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
  let currentSg = null;

  const ensureNode = (tok) => {
    const parsed = parseNodeToken(tok);
    if (!parsed) return null;
    if (!nodes.has(parsed.id)) {
      nodes.set(parsed.id, { id: parsed.id, label: parsed.label || parsed.id, subgraph: currentSg ? currentSg.id : null });
    } else if (parsed.label) {
      nodes.get(parsed.id).label = parsed.label;
    }
    const n = nodes.get(parsed.id);
    if (currentSg && !n.subgraph) {
      n.subgraph = currentSg.id;
    }
    if (currentSg && !currentSg.nodeIds.includes(parsed.id)) {
      currentSg.nodeIds.push(parsed.id);
    }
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
    if (/^end$/i.test(line)) {
      currentSg = null;
      continue;
    }
    // Edge with optional label: A -->|"label"| B  OR  A -->|label| B  OR  A --> B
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
  return { dir, nodes: Array.from(nodes.values()), edges, subgraphs };
}

function layoutAndRender(graph, uid) {
  const { dir, nodes, edges, subgraphs } = graph;
  const nodeMap = new Map(nodes.map(n => [n.id, n]));

  // Compute node levels (longest path topological layering; handles simple back-edges safely)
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

  // Size nodes based on wrapped text
  const charW = 7.4;
  const lineH = 18;
  const padX = 18;
  const padY = 12;
  const maxWrap = dir === 'LR' ? 24 : 34;

  for (const n of nodes) {
    n.lines = wrapText(n.label, maxWrap);
    const maxLen = Math.max(...n.lines.map(l => l.length), 8);
    n.w = Math.max(120, Math.round(maxLen * charW + padX * 2));
    n.h = Math.max(44, Math.round(n.lines.length * lineH + padY * 2));
  }

  const outerPad = 24;
  const gapCross = 28;
  const gapMain = dir === 'LR' ? 76 : 58;
  const hasEdgeLabels = edges.some(e => e.label);
  const effectiveGapMain = hasEdgeLabels ? gapMain + (dir === 'LR' ? 28 : 12) : gapMain;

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
    const extraSg = subgraphs.length ? 30 : 0;
    totalW = maxRowW + outerPad * 2 + extraSg * 2;
    let curY = outerPad + (subgraphs.length ? 16 : 0);
    for (const m of layerMeta) {
      let curX = (totalW - m.rowW) / 2;
      for (const n of m.row) {
        n.x = Math.round(curX);
        n.y = Math.round(curY + (m.rowH - n.h) / 2);
        curX += n.w + gapCross;
      }
      curY += m.rowH + effectiveGapMain;
    }
    totalH = Math.round(curY - effectiveGapMain + outerPad + (subgraphs.length ? 16 : 0));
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
      curX += m.colW + effectiveGapMain;
    }
    totalW = Math.round(curX - effectiveGapMain + outerPad);
  }

  const markerId = `mf-arrow-${uid}`;
  const out = [];
  const titleText = nodes.slice(0, 3).map(n => n.label).join(' -> ');

  out.push(
    `<figure class="mermaid-chart-container" role="img" aria-label="${esc('Architecture diagram: ' + titleText)}">`,
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${totalW} ${totalH}" width="${totalW}" height="${totalH}" class="mermaid-svg" style="max-width:100%;height:auto;display:block;font-family:var(--font-sans,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif);">`,
    `<defs><marker id="${markerId}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M 0 1 L 10 5 L 0 9 z" style="fill:var(--color-accent,#f59e0b);"/></marker></defs>`
  );

  // Subgraph boxes behind edges and nodes
  for (const sg of subgraphs) {
    const sgNodes = sg.nodeIds.map(id => nodeMap.get(id)).filter(Boolean);
    if (!sgNodes.length) continue;
    const minX = Math.min(...sgNodes.map(n => n.x)) - 18;
    const minY = Math.min(...sgNodes.map(n => n.y)) - 34;
    const maxX = Math.max(...sgNodes.map(n => n.x + n.w)) + 18;
    const maxY = Math.max(...sgNodes.map(n => n.y + n.h)) + 14;
    out.push(
      `<g class="mermaid-subgraph">`,
      `<rect x="${minX}" y="${minY}" width="${maxX - minX}" height="${maxY - minY}" rx="12" style="fill:var(--color-bg-surface-subtle,rgba(255,255,255,0.03));stroke:var(--color-border-strong,#444);stroke-width:1.25;stroke-dasharray:5 4;"/>`,
      `<text x="${minX + 12}" y="${minY + 19}" font-size="11.5" font-weight="700" style="fill:var(--color-text-secondary,#94a3b8);letter-spacing:0.02em;">${esc(sg.title)}</text>`,
      `</g>`
    );
  }

  // Edges
  for (const e of edges) {
    const a = nodeMap.get(e.from);
    const b = nodeMap.get(e.to);
    if (!a || !b) continue;
    let x1, y1, x2, y2, cx1, cy1, cx2, cy2;
    if (dir === 'TD') {
      x1 = a.x + a.w / 2;
      y1 = a.y + a.h;
      x2 = b.x + b.w / 2;
      y2 = b.y - 2;
      const midY = (y1 + y2) / 2;
      cx1 = x1; cy1 = midY; cx2 = x2; cy2 = midY;
    } else {
      x1 = a.x + a.w;
      y1 = a.y + a.h / 2;
      x2 = b.x - 2;
      y2 = b.y + b.h / 2;
      const midX = (x1 + x2) / 2;
      cx1 = midX; cy1 = y1; cx2 = midX; cy2 = y2;
    }
    const d = `M ${x1.toFixed(1)} ${y1.toFixed(1)} C ${cx1.toFixed(1)} ${cy1.toFixed(1)}, ${cx2.toFixed(1)} ${cy2.toFixed(1)}, ${x2.toFixed(1)} ${y2.toFixed(1)}`;
    out.push(`<path d="${d}" fill="none" style="stroke:var(--color-accent,#f59e0b);stroke-width:1.75;opacity:0.9;" marker-end="url(#${markerId})"/>`);

    if (e.label) {
      const lx = (x1 + x2) / 2;
      const ly = (y1 + y2) / 2;
      const lw = Math.max(40, Math.round(e.label.length * 6.4 + 14));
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

function decodeHtmlEntities(s) {
  return s
    .replace(/&quot;/g, '"')
    .replace(/&#x27;|&#39;|&apos;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&');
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
