// Crisp, accessible inline SVG charts with zero external libraries

export function renderRing({ value, max, color, label, displayValue, meta }) {
  const safeMax = Math.max(1, max);
  const ratio = Math.min(1, Math.max(0, value / safeMax));
  const r = 46;
  const circ = 2 * Math.PI * r;
  const offset = circ * (1 - ratio);

  return `
    <div class="ring-stat">
      <div class="ring-wrap" role="img" aria-label="${label}: ${displayValue} (${Math.round(ratio * 100)}% of goal)">
        <svg viewBox="0 0 112 112" aria-hidden="true">
          <circle cx="56" cy="56" r="${r}" fill="none" stroke="var(--ring-track)" stroke-width="10" />
          <circle
            cx="56"
            cy="56"
            r="${r}"
            fill="none"
            stroke="${color}"
            stroke-width="10"
            stroke-linecap="round"
            stroke-dasharray="${circ.toFixed(2)}"
            stroke-dashoffset="${offset.toFixed(2)}"
            style="transition: stroke-dashoffset 450ms cubic-bezier(0.22, 1, 0.36, 1);"
          />
        </svg>
        <div class="ring-center">
          <strong>${displayValue}</strong>
          <span>${Math.round(ratio * 100)}%</span>
        </div>
      </div>
      <div>
        <div class="ring-label">${label}</div>
        <div class="ring-meta">${meta}</div>
      </div>
    </div>
  `;
}

export function renderBarChart({ items, height = 180, unitLabel = '', color = 'var(--accent)', emptyText = 'No data yet.' }) {
  if (!items || !items.length) {
    return `<div class="empty-state text-sm">${emptyText}</div>`;
  }
  const width = 560;
  const padTop = 22;
  const padBottom = 34;
  const padX = 16;
  const chartH = height - padTop - padBottom;
  const maxVal = Math.max(1, ...items.map((i) => i.value));
  const slotW = (width - padX * 2) / items.length;
  const barW = Math.min(44, Math.max(12, slotW * 0.56));

  const gridLines = [0, 0.5, 1]
    .map((pct) => {
      const y = padTop + chartH * (1 - pct);
      return `<line x1="${padX}" x2="${width - padX}" y1="${y}" y2="${y}" stroke="var(--border)" stroke-dasharray="${pct === 0 ? '' : '4 4'}" />`;
    })
    .join('');

  const bars = items
    .map((item, idx) => {
      const cx = padX + slotW * idx + slotW / 2;
      const barH = Math.max(item.value > 0 ? 6 : 2, (item.value / maxVal) * chartH);
      const x = cx - barW / 2;
      const y = padTop + chartH - barH;
      const fill = item.active ? color : item.value > 0 ? `color-mix(in srgb, ${color} 72%, transparent)` : 'var(--ring-track)';
      return `
        <g>
          <title>${item.label}: ${item.value}${unitLabel}</title>
          <rect x="${x}" y="${y}" width="${barW}" height="${barH}" rx="7" fill="${fill}" />
          ${item.value > 0 ? `<text x="${cx}" y="${y - 6}" text-anchor="middle" fill="var(--text-secondary)" font-size="11" font-family="var(--font-mono)" font-weight="600">${item.shortValue ?? item.value}</text>` : ''}
          <text x="${cx}" y="${height - 10}" text-anchor="middle" fill="${item.active ? 'var(--text)' : 'var(--text-muted)'}" font-size="11.5" font-weight="${item.active ? '700' : '500'}">${item.label}</text>
        </g>
      `;
    })
    .join('');

  return `
    <div class="chart-container">
      <svg viewBox="0 0 ${width} ${height}" role="img" aria-label="Bar chart showing ${items.map((i) => `${i.label} ${i.value}${unitLabel}`).join(', ')}">
        ${gridLines}
        ${bars}
      </svg>
    </div>
  `;
}

export function renderLineChart({ points, height = 190, color = 'var(--cyan)', unitLabel = '', emptyText = 'Log at least two entries to see a trend line.' }) {
  if (!points || points.length < 2) {
    return `<div class="empty-state text-sm">${emptyText}</div>`;
  }
  const width = 560;
  const padTop = 26;
  const padBottom = 34;
  const padX = 36;
  const chartW = width - padX * 2;
  const chartH = height - padTop - padBottom;

  const vals = points.map((p) => p.value);
  const rawMin = Math.min(...vals);
  const rawMax = Math.max(...vals);
  const span = Math.max(0.8, rawMax - rawMin);
  const minVal = rawMin - span * 0.2;
  const maxVal = rawMax + span * 0.2;

  const coords = points.map((p, i) => {
    const x = padX + (i / (points.length - 1)) * chartW;
    const y = padTop + chartH - ((p.value - minVal) / (maxVal - minVal)) * chartH;
    return { ...p, x, y };
  });

  const pathD = coords.map((c, i) => `${i === 0 ? 'M' : 'L'} ${c.x.toFixed(1)} ${c.y.toFixed(1)}`).join(' ');
  const areaD = `${pathD} L ${coords[coords.length - 1].x.toFixed(1)} ${padTop + chartH} L ${coords[0].x.toFixed(1)} ${padTop + chartH} Z`;
  const gradId = `line-grad-${Math.random().toString(36).slice(2, 7)}`;

  const grid = [0, 0.5, 1]
    .map((pct) => {
      const y = padTop + chartH * (1 - pct);
      return `<line x1="${padX}" x2="${width - padX}" y1="${y}" y2="${y}" stroke="var(--border)" stroke-dasharray="${pct === 0 ? '' : '4 4'}" />`;
    })
    .join('');

  const dots = coords
    .map(
      (c) => `
      <g>
        <title>${c.label}: ${c.value}${unitLabel}</title>
        <circle cx="${c.x}" cy="${c.y}" r="5" fill="var(--bg-elevated)" stroke="${color}" stroke-width="2.5" />
        <text x="${c.x}" y="${c.y - 10}" text-anchor="middle" fill="var(--text)" font-size="11" font-family="var(--font-mono)" font-weight="600">${c.value}</text>
        <text x="${c.x}" y="${height - 10}" text-anchor="middle" fill="var(--text-muted)" font-size="11">${c.label}</text>
      </g>
    `,
    )
    .join('');

  return `
    <div class="chart-container">
      <svg viewBox="0 0 ${width} ${height}" role="img" aria-label="Trend chart: ${points.map((p) => `${p.label} ${p.value}${unitLabel}`).join(', ')}">
        <defs>
          <linearGradient id="${gradId}" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="${color}" stop-opacity="0.28" />
            <stop offset="100%" stop-color="${color}" stop-opacity="0.01" />
          </linearGradient>
        </defs>
        ${grid}
        <path d="${areaD}" fill="url(#${gradId})" />
        <path d="${pathD}" fill="none" stroke="${color}" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" />
        ${dots}
      </svg>
    </div>
  `;
}

export function renderHeatmap(history) {
  const byDate = {};
  for (const w of history) {
    const d = new Date(w.startedAt);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    byDate[key] = (byDate[key] || 0) + (Number(w.durationMin) || 0);
  }

  const weeks = 12;
  const today = new Date();
  today.setHours(12, 0, 0, 0);
  // Align end to current week's Sunday
  const dayOfWeek = (today.getDay() + 6) % 7; // Mon=0..Sun=6
  const start = new Date(today);
  start.setDate(today.getDate() - dayOfWeek - (weeks - 1) * 7);

  let colsHtml = '';
  for (let w = 0; w < weeks; w += 1) {
    let cellsHtml = '';
    for (let d = 0; d < 7; d += 1) {
      const cellDate = new Date(start);
      cellDate.setDate(start.getDate() + w * 7 + d);
      const key = `${cellDate.getFullYear()}-${String(cellDate.getMonth() + 1).padStart(2, '0')}-${String(cellDate.getDate()).padStart(2, '0')}`;
      const mins = byDate[key] || 0;
      const lvl = mins === 0 ? 0 : mins < 25 ? 1 : mins < 40 ? 2 : mins < 50 ? 3 : 4;
      const label = `${cellDate.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}: ${mins} min`;
      cellsHtml += `<div class="heatmap-cell ${lvl ? `lvl-${lvl}` : ''}" title="${label}" aria-label="${label}"></div>`;
    }
    colsHtml += `<div class="heatmap-col">${cellsHtml}</div>`;
  }

  return `
    <div>
      <div class="heatmap-grid" role="img" aria-label="12-week workout consistency heatmap">${colsHtml}</div>
      <div class="heatmap-legend" style="margin-top: 10px;">
        <span>Less</span>
        <span class="heatmap-legend-box" style="background: var(--heat-0);"></span>
        <span class="heatmap-legend-box" style="background: var(--heat-1);"></span>
        <span class="heatmap-legend-box" style="background: var(--heat-2);"></span>
        <span class="heatmap-legend-box" style="background: var(--heat-3);"></span>
        <span class="heatmap-legend-box" style="background: var(--heat-4);"></span>
        <span>More</span>
      </div>
    </div>
  `;
}
