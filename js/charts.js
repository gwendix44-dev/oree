// Orée — graphiques SVG légers : anneaux, barres, courbe, donut. Couleurs passées en var(--c-…).
const r2 = (n) => Math.round(n * 100) / 100;

// Anneau simple. value 0..1 (au-delà de 1, le trait fait un tour complet).
export function ring(value, { size = 64, stroke = 8, color = 'var(--c-blue)', label = '' } = {}) {
  const r = (size - stroke) / 2; const c = 2 * Math.PI * r;
  const v = Math.max(0, Math.min(1, value || 0));
  return `<svg class="ring" viewBox="0 0 ${size} ${size}" width="${size}" height="${size}" role="img" aria-label="${label}">
    <circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="${color}" stroke-opacity=".18" stroke-width="${stroke}"/>
    <circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="${color}" stroke-width="${stroke}" stroke-linecap="round"
      stroke-dasharray="${r2(c * v)} ${r2(c)}" transform="rotate(-90 ${size / 2} ${size / 2})" class="ring-val"/>
  </svg>`;
}

// Anneaux concentriques façon « Activité ». rings = [{ value, color }], de l'extérieur vers l'intérieur.
export function rings(list, { size = 150, stroke = 16, gap = 3, label = '' } = {}) {
  const cx = size / 2;
  return `<svg class="rings" viewBox="0 0 ${size} ${size}" role="img" aria-label="${label}">${list.map((g, i) => {
    const r = cx - stroke / 2 - i * (stroke + gap); const c = 2 * Math.PI * r;
    const v = Math.max(0, Math.min(1, g.value || 0));
    return `<circle cx="${cx}" cy="${cx}" r="${r}" fill="none" stroke="${g.color}" stroke-opacity=".2" stroke-width="${stroke}"/>
      <circle cx="${cx}" cy="${cx}" r="${r}" fill="none" stroke="${g.color}" stroke-width="${stroke}" stroke-linecap="round"
        stroke-dasharray="${v > 0 ? `${r2(Math.max(c * v, 0.01))} ${r2(c)}` : `0 ${r2(c)}`}" transform="rotate(-90 ${cx} ${cx})" class="ring-val"/>`;
  }).join('')}</svg>`;
}

// Barres verticales en HTML (s'adaptent à la largeur). values = [{ v, label, hi }]
export function bars(values, { color = 'var(--c-green)', height = 64, showLabels = false, max } = {}) {
  const m = max ?? Math.max(1, ...values.map((x) => x.v));
  return `<div class="bars" style="--h:${height}px" aria-hidden="true">${values.map((x) => `
    <span class="bar-col ${x.hi ? 'is-hi' : ''}" title="${x.title || ''}"><i style="height:${x.v ? Math.max(4, (x.v / m) * 100) : 0}%;background:${x.color || color}"></i>${showLabels ? `<small>${x.label ?? ''}</small>` : ''}</span>`).join('')}</div>`;
}

// Courbe (sparkline) SVG, largeur fluide.
export function spark(values, { color = 'var(--c-blue)', height = 44, fill = true } = {}) {
  if (values.length < 2) return '';
  const w = 100; const min = Math.min(...values); const max = Math.max(...values); const span = max - min || 1;
  const pts = values.map((v, i) => [r2((i / (values.length - 1)) * w), r2(height - 4 - ((v - min) / span) * (height - 10))]);
  const d = pts.map((p, i) => `${i ? 'L' : 'M'}${p[0]} ${p[1]}`).join(' ');
  const last = pts.at(-1);
  return `<svg class="spark" viewBox="0 0 ${w} ${height}" preserveAspectRatio="none" style="height:${height}px" aria-hidden="true">
    ${fill ? `<path d="${d} L${w} ${height} L0 ${height}Z" fill="${color}" fill-opacity=".12"/>` : ''}
    <path d="${d}" fill="none" stroke="${color}" stroke-width="2" vector-effect="non-scaling-stroke" stroke-linejoin="round" stroke-linecap="round"/>
    <circle cx="${last[0]}" cy="${last[1]}" r="2.6" fill="${color}" vector-effect="non-scaling-stroke"/>
  </svg>`;
}

// Donut : parts = [{ v, color }]
export function donut(parts, { size = 140, stroke = 18, label = '' } = {}) {
  const total = parts.reduce((s, p) => s + p.v, 0) || 1;
  const r = (size - stroke) / 2; const c = 2 * Math.PI * r; const cx = size / 2;
  let acc = 0; const gapLen = parts.length > 1 ? 2.5 : 0;
  return `<svg class="donut" viewBox="0 0 ${size} ${size}" width="${size}" height="${size}" role="img" aria-label="${label}">
    <circle cx="${cx}" cy="${cx}" r="${r}" fill="none" stroke="var(--fill)" stroke-width="${stroke}"/>
    ${parts.map((p) => {
      const len = (p.v / total) * c; const seg = `<circle cx="${cx}" cy="${cx}" r="${r}" fill="none" stroke="${p.color}" stroke-width="${stroke}"
        stroke-dasharray="${r2(Math.max(len - gapLen, 0.5))} ${r2(c)}" stroke-dashoffset="${r2(-acc)}" transform="rotate(-90 ${cx} ${cx})"/>`;
      acc += len; return seg;
    }).join('')}
  </svg>`;
}
