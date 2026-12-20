/* Utilidades de interfaz compartidas — íconos, buses, formatos */
window.MS = window.MS || {};
(function (MS) {
  const P = {
    search: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
    bell: '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>',
    map: '<path d="M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3z"/><path d="M9 3v15M15 6v15"/>',
    star: '<path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
    locate: '<circle cx="12" cy="12" r="4"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/>',
    layers: '<path d="m12 2 10 5-10 5L2 7z"/><path d="m2 17 10 5 10-5"/><path d="m2 12 10 5 10-5"/>',
    route: '<circle cx="6" cy="19" r="3"/><path d="M9 19h8.5a3.5 3.5 0 0 0 0-7h-11a3.5 3.5 0 0 1 0-7H15"/><circle cx="18" cy="5" r="3"/>',
    bike: '<circle cx="5.5" cy="17.5" r="3.5"/><circle cx="18.5" cy="17.5" r="3.5"/><path d="M15 6a1 1 0 1 0 0-2 1 1 0 0 0 0 2zM12 17.5V14l-3-3 4-3 2 3h2"/>',
    users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>',
    clock: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
    camera: '<path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/>',
    sliders: '<path d="M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6"/>',
    chart: '<path d="M3 3v18h18"/><path d="M18 17V9M13 17V5M8 17v-3"/>',
    grid: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/>',
    bus: '<path d="M8 6v6M15 6v6M2 12h19.6M18 18h3s.5-1.7.8-2.8c.1-.4.2-.8.2-1.2 0-.4-.1-.8-.2-1.2l-1.4-5C20.1 6.8 19.1 6 18 6H4a2 2 0 0 0-2 2v10h3"/><circle cx="7" cy="18" r="2"/><path d="M9 18h5"/><circle cx="16" cy="18" r="2"/>',
    sparkles: '<path d="M12 3l1.9 5.8L20 10.7l-6.1 1.9L12 18.5l-1.9-5.9L4 10.7l6.1-1.9z"/>',
    right: '<path d="m9 18 6-6-6-6"/>', left: '<path d="m15 18-6-6 6-6"/>', up: '<path d="m18 15-6-6-6 6"/>', down: '<path d="m6 9 6 6 6-6"/>',
    x: '<path d="M18 6 6 18M6 6l12 12"/>', check: '<path d="M20 6 9 17l-5-5"/>',
    alert: '<path d="m21.7 18-8-14a2 2 0 0 0-3.4 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.7-3z"/><path d="M12 9v4M12 17h.01"/>',
    pin: '<path d="M12 2a7 7 0 0 0-7 7c0 5 7 13 7 13s7-8 7-13a7 7 0 0 0-7-7z"/><circle cx="12" cy="9" r="2.5"/>',
    nav: '<path d="M3 11l19-9-9 19-2-8z"/>',
    walk: '<circle cx="13" cy="4" r="2"/><path d="M7 21l3-6 3 2v5M10 15l1-6 4 3 3 1M8 10l3-1"/>',
    cube: '<path d="M21 16V8l-9-5-9 5v8l9 5z"/><path d="M3.3 7 12 12l8.7-5M12 22V12"/>',
    eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    signal: '<path d="M2 20h.01M7 20v-4M12 20v-8M17 20V8M22 4v16"/>',
    signalOff: '<path d="M2 20h.01M7 20v-4M12 20v-8M2 2l20 20"/>',
    info: '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/>',
    plus: '<path d="M12 5v14M5 12h14"/>', minus: '<path d="M5 12h14"/>',
    heat: '<circle cx="12" cy="12" r="3"/><circle cx="12" cy="12" r="7" stroke-dasharray="2 3"/><circle cx="12" cy="12" r="10.5" stroke-dasharray="2 4"/>',
    send: '<path d="m22 2-7 20-4-9-9-4z"/><path d="M22 2 11 13"/>',
    play: '<path d="M6 4l14 8-14 8z"/>', pause: '<path d="M7 4v16M17 4v16"/>',
    reset: '<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/>',
    menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
    door: '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M12 3v18"/>',
    radio: '<circle cx="12" cy="12" r="2"/><path d="M16.2 7.8a6 6 0 0 1 0 8.4M7.8 16.2a6 6 0 0 1 0-8.4M19.1 4.9a10 10 0 0 1 0 14.2M4.9 19.1a10 10 0 0 1 0-14.2"/>',
    cpu: '<rect x="5" y="5" width="14" height="14" rx="2"/><path d="M9 9h6v6H9zM9 2v3M15 2v3M9 19v3M15 19v3M2 9h3M2 15h3M19 9h3M19 15h3"/>',
    battery: '<rect x="2" y="7" width="18" height="10" rx="2"/><path d="M22 11v2M6 11v2"/>',
    table: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 10h18M9 4v16"/>',
    swap: '<path d="M7 16V4M3 8l4-4 4 4M17 8v12M21 16l-4 4-4-4"/>',
    flag: '<path d="M4 22V4M4 4h12l-2 4 2 4H4"/>',
  };
  function icon(name, cls = '') { return `<svg class="ic ${cls}" viewBox="0 0 24 24" aria-hidden="true">${P[name] || ''}</svg>`; }

  /* ---------- Ilustraciones de bus (conceptuales, editables) ---------- */
  function busIso(doors = 2, accent = '#005CA9') {
    const Pt = (t, s) => `${(18 + 173 * t).toFixed(1)},${(130 + 100 * t - 75 * s).toFixed(1)}`;
    const F = (u, s) => `${(243 - 52 * u).toFixed(1)},${(200 + 30 * u - 75 * s).toFixed(1)}`;
    const poly = (pts, fill, extra = '') => `<polygon points="${pts.join(' ')}" fill="${fill}" ${extra}/>`;
    let s = '';
    s += poly(['76,106', '249,206', '197,236', '24,136'], '#0F172A', 'opacity=".10"');
    s += poly(['70,25', '243,125', '191,155', '18,55'], '#F1F5F9', 'stroke="#CBD5E1"');
    s += poly(['112.9,69', '156.2,94', '135.4,106', '92.1,81'], '#E2E8F0', 'stroke="#CBD5E1"');
    s += poly(['18,130', '191,230', '191,155', '18,55'], '#FFFFFF', 'stroke="#CBD5E1"');
    s += poly([Pt(.04, .5), Pt(.96, .5), Pt(.96, .88), Pt(.04, .88)], '#1E293B', 'opacity=".88"');
    for (const t of [.2, .36, .52, .68, .84]) { const a = Pt(t, .5).split(','), b = Pt(t, .88).split(','); s += `<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="#fff" stroke-width="2"/>`; }
    s += poly([Pt(0, .3), Pt(1, .3), Pt(1, .4), Pt(0, .4)], '#003B71');
    s += poly([Pt(0, .4), Pt(1, .4), Pt(1, .44), Pt(0, .44)], accent);
    const door = (a, b) => poly([Pt(a, .05), Pt(b, .05), Pt(b, .86), Pt(a, .86)], '#334155', 'stroke="#fff" stroke-width="1.5"');
    s += door(.8, .92); if (doors === 2) s += door(.38, .5);
    s += poly(['243,200', '191,230', '191,155', '243,125'], '#E2E8F0', 'stroke="#CBD5E1"');
    s += poly([F(.08, .48), F(.92, .48), F(.92, .86), F(.08, .86)], '#1E293B', 'opacity=".9"');
    s += poly([F(0, .3), F(1, .3), F(1, .4), F(0, .4)], '#003B71');
    s += poly([F(.12, .9), F(.88, .9), F(.88, .98), F(.12, .98)], accent);
    s += `<circle cx="${F(.18, .16).split(',')[0]}" cy="${F(.18, .16).split(',')[1]}" r="4" fill="#FDE68A"/><circle cx="${F(.82, .16).split(',')[0]}" cy="${F(.82, .16).split(',')[1]}" r="4" fill="#FDE68A"/>`;
    for (const t of [.16, .68]) { const [x, y] = Pt(t, 0).split(','); s += `<ellipse cx="${x}" cy="${y}" rx="15" ry="11" transform="rotate(30 ${x} ${y})" fill="#0F172A"/><ellipse cx="${x}" cy="${y}" rx="6" ry="4.5" transform="rotate(30 ${x} ${y})" fill="#94A3B8"/>`; }
    return `<svg viewBox="0 0 260 250" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Bus de ${doors} puerta${doors > 1 ? 's' : ''} (representación conceptual)">${s}</svg>`;
  }

  /* Buses de la flota ESPOL en vista 3/4 (referencia: fotografías del 18/11).
   * clase: urbano (tipo FTR, letrero ESPOL), coach (parabrisas curvo, espejos tipo antena), buseta (tipo Rosa). */
  function busFleet(clase = 'urbano', o = {}) {
    const D = { urbano: { L: 200, H: 78, W: 58 }, coach: { L: 212, H: 86, W: 58 }, buseta: { L: 150, H: 72, W: 52 } }[clase] || { L: 200, H: 78, W: 58 };
    const { L, H, W } = D;
    const c = 0.866, s = 0.5, Ox = 22 + (212 - L) * c / 2, Oy = 150 + (212 - L) * s / 2;
    const NAVY = '#1F3A6E', GLASS = '#22324A', GLASS2 = '#3B4C66';
    const slant = clase === 'coach' ? 14 : clase === 'buseta' ? 8 : 0;
    const P = (t, z) => [Ox + t * L * c, Oy + t * L * s - z];
    const F = (u, z) => { const b = z / H * slant; const p = P(1, z); return [p[0] + u * W * c - b * c, p[1] - u * W * s - b * s]; };
    const pt = a => a.map(v => v.toFixed(1)).join(',');
    const poly = (pts, fill, ex = '') => `<polygon points="${pts.map(pt).join(' ')}" fill="${fill}" ${ex}/>`;
    const sideRect = (t0, t1, z0, z1, fill, ex) => poly([P(t0, z0), P(t1, z0), P(t1, z1), P(t0, z1)], fill, ex);
    const frontRect = (u0, u1, z0, z1, fill, ex) => poly([F(u0, z0), F(u1, z0), F(u1, z1), F(u0, z1)], fill, ex);
    const sideText = (t, z, txt, size, fill, w = 800) => { const [x, y] = P(t, z); return `<text transform="matrix(${c},${s},0,1,${x.toFixed(1)},${y.toFixed(1)})" font-family="Manrope" font-weight="${w}" font-size="${size}" fill="${fill}">${txt}</text>`; };
    const frontText = (u, z, txt, size, fill, anchor = 'middle', w = 800) => { const [x, y] = F(u, z); return `<text transform="matrix(${c},${-s},0,1,${x.toFixed(1)},${y.toFixed(1)})" text-anchor="${anchor}" font-family="Manrope" font-weight="${w}" font-size="${size}" fill="${fill}">${txt}</text>`; };
    const doors = o.puertas === 2 ? [[.86, .955], [.44, .53]] : [[.86, .955]];
    if (clase === 'buseta') doors[0] = [.52, .64];
    let g = '';
    const sh = q => [q[0] + 5, q[1] + 7];
    g += poly([sh(P(-.02, 0)), sh(P(1.02, 0)), sh([P(1.02, 0)[0] + W * c, P(1.02, 0)[1] - W * s]), sh([P(-.02, 0)[0] + W * c, P(-.02, 0)[1] - W * s])], '#0F172A', 'opacity=".09"');
    const roofEnd = 1 - slant / L;
    g += poly([P(0, H), P(roofEnd, H), [P(roofEnd, H)[0] + W * c, P(roofEnd, H)[1] - W * s], [P(0, H)[0] + W * c, P(0, H)[1] - W * s]], '#EEF2F6', 'stroke="#CBD5E1" stroke-width=".8"');
    if (clase !== 'buseta') g += poly([P(.36, H + 7), P(.56, H + 7), [P(.56, H + 7)[0] + W * c * .7, P(.56, H + 7)[1] - W * s * .7], [P(.36, H + 7)[0] + W * c * .7, P(.36, H + 7)[1] - W * s * .7]], '#E2E8F0', 'stroke="#CBD5E1" stroke-width=".8"');
    g += poly([P(0, 0), P(1, 0), P(1, H), P(0, H)], '#FFFFFF', 'stroke="#CBD5E1" stroke-width="1"');
    if (o.accent) g += sideRect(0, roofEnd, H - 4, H, o.accent);
    if (clase === 'urbano') g += poly([P(.42, H * .1), P(.84, H * .1), P(.84, H * .5), P(.26, H * .5)], NAVY);
    else if (clase === 'coach') g += poly([P(.2, H * .12), P(.84, H * .12), P(.84, H * .52), P(.34, H * .52)], NAVY);
    else g += poly([P(.12, H * .2), P(.5, H * .2), P(.5, H * .52), P(.3, H * .52)], NAVY);
    const zW0 = clase === 'coach' ? H * .55 : H * .52, zW1 = clase === 'coach' ? H * .9 : H * .87;
    if (clase === 'coach') {
      g += sideRect(.03, .84, zW0, zW1, GLASS, 'opacity=".92"');
    } else {
      const n = clase === 'buseta' ? 4 : 6; const a = .04, b = clase === 'buseta' ? .5 : .84; const step = (b - a) / n;
      for (let i = 0; i < n; i++) { const t0 = a + i * step + .006, t1 = a + (i + 1) * step - .006; if (doors.some(([d0, d1]) => t1 > d0 && t0 < d1)) continue; g += sideRect(t0, t1, zW0, zW1, GLASS, 'opacity=".9"'); g += sideRect(t0, t1, zW0 + (zW1 - zW0) * .48, zW0 + (zW1 - zW0) * .52, '#94A3B8', 'opacity=".5"'); }
      if (clase === 'buseta') g += sideRect(.66, .9, zW0, zW1, GLASS, 'opacity=".9"');
    }
    for (const [d0, d1] of doors) { g += sideRect(d0, d1, H * .04, H * .9, '#475569', 'stroke="#fff" stroke-width="1.2"'); g += sideRect(d0 + .006, d1 - .006, H * .5, H * .86, GLASS2); g += sideRect((d0 + d1) / 2 - .002, (d0 + d1) / 2 + .002, H * .04, H * .9, '#CBD5E1'); }
    if (clase !== 'buseta') g += sideText(.56, H * .23, 'espol', 15, '#fff');
    else g += sideText(.17, H * .28, 'espol', 12, '#fff');
    if (o.numero) { const [x, y] = P(clase === 'coach' ? .8 : .82, H * .38); g += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="6.5" fill="#fff" stroke="${NAVY}" stroke-width="1.2"/><text x="${x.toFixed(1)}" y="${(y + 3).toFixed(1)}" text-anchor="middle" font-family="Space Grotesk" font-weight="700" font-size="7" fill="${NAVY}">${o.numero}</text>`; }
    g += poly([F(0, 0), F(1, 0), F(1, H), F(0, H)], '#F4F6F9', 'stroke="#CBD5E1" stroke-width="1"');
    if (clase === 'urbano') {
      g += frontRect(.06, .94, H * .86, H * .99, '#1E293B');
      g += frontText(.5, H * .885, 'ESPOL', 8.5, '#F8FAFC');
      g += frontRect(.05, .95, H * .44, H * .84, GLASS); g += frontRect(.49, .51, H * .44, H * .84, '#F4F6F9');
      g += frontRect(.12, .88, H * .3, H * .38, '#CBD5E1'); g += frontRect(.12, .88, H * .25, H * .27, '#CBD5E1');
    } else if (clase === 'coach') {
      g += frontRect(.04, .96, H * .4, H * .93, GLASS); g += frontRect(.04, .96, H * .82, H * .93, '#0F172A', 'opacity=".55"');
      g += frontText(.5, H * .855, 'espol', 7.5, '#E2E8F0', 'middle', 700);
      g += frontRect(.18, .82, H * .22, H * .3, '#94A3B8');
      for (const u of [0, 1]) { const [x, y] = F(u, H * .9); const dx = u ? 1 : -1; g += `<path d="M${x.toFixed(1)},${y.toFixed(1)} c${(dx * 6).toFixed(1)},-12 ${(dx * 18).toFixed(1)},-10 ${(dx * 18).toFixed(1)},4 l0,14" fill="none" stroke="#E2E8F0" stroke-width="5" stroke-linecap="round"/><path d="M${x.toFixed(1)},${y.toFixed(1)} c${(dx * 6).toFixed(1)},-12 ${(dx * 18).toFixed(1)},-10 ${(dx * 18).toFixed(1)},4 l0,14" fill="none" stroke="#94A3B8" stroke-width="1"/>`; }
    } else {
      g += frontRect(.06, .94, H * .5, H * .9, GLASS);
      g += frontText(.5, H * .3, 'espol', 8, NAVY, 'middle', 800);
      g += frontRect(.2, .8, H * .16, H * .22, '#CBD5E1');
    }
    g += frontRect(0, 1, 0, H * .13, '#E2E8F0');
    for (const u of [.12, .88]) { const [x, y] = F(u, H * .2); g += `<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="4.2" ry="3.4" fill="#FEF3C7" stroke="#CBD5E1"/>`; }
    if (o.placa) { g += frontRect(.3, .7, H * .03, H * .14, '#F2CF4A', 'stroke="#1E293B" stroke-width=".6"'); g += frontText(.5, H * .048, o.placa, 6.2, '#111827', 'middle', 800); }
    for (const t of clase === 'buseta' ? [.18, .78] : [.16, .76]) { const [x, y] = P(t, 0); g += `<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="15" ry="11" transform="rotate(30 ${x.toFixed(1)} ${y.toFixed(1)})" fill="#111827"/><ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="6.5" ry="4.8" transform="rotate(30 ${x.toFixed(1)} ${y.toFixed(1)})" fill="#9CA3AF"/>`; }
    const lbl = `${clase === 'coach' ? 'Bus tipo coach' : clase === 'buseta' ? 'Buseta' : 'Bus urbano'}${o.placa ? ' ' + o.placa : ''}`;
    return `<svg viewBox="0 18 285 262" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${lbl}">${g}</svg>`;
  }

  /** Vista superior con aforo agregado (Smart Occupancy). No representa posiciones de pasajeros. */
  function busTop(occ, cap, w = 96) {
    const pct = cap ? Math.min(1, occ / cap) : 0;
    const lv = occLevel(occ, cap);
    const h = Math.round(196 * pct);
    return `<svg viewBox="0 0 104 240" width="${w}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Ocupación ${occ} de ${cap}">
      <rect x="1" y="1" width="94" height="238" rx="22" fill="#fff" stroke="#CBD5E1" stroke-width="1.5"/>
      <rect x="10" y="8" width="76" height="18" rx="8" fill="#1E293B"/>
      <clipPath id="cab${w}${occ}"><rect x="10" y="34" width="76" height="196" rx="14"/></clipPath>
      <g clip-path="url(#cab${w}${occ})"><rect x="10" y="34" width="76" height="196" fill="#F1F5F9"/>
      <rect x="10" y="${34 + 196 - h}" width="76" height="${h}" fill="${lv.color}" opacity=".35" style="transition:all .5s"/>
      ${[1, 2, 3].map(i => `<rect x="10" y="${34 + 49 * i}" width="76" height="1" fill="#fff"/>`).join('')}</g>
      <rect x="96" y="40" width="5" height="34" rx="2" fill="#334155"/>
    </svg>`;
  }

  function occLevel(occ, cap) {
    const p = cap ? occ / cap : 0;
    if (occ >= cap) return { key: 'lleno', label: 'Lleno', short: 'Lleno', color: '#DC2626', icon: 'x' };
    if (p >= .8) return { key: 'alta', label: 'Casi lleno', short: 'Casi lleno', color: '#F97316', text: '#C2410C', icon: 'alert' };
    if (p >= .55) return { key: 'med', label: 'Pocos espacios', short: 'Pocos espacios', color: '#EAB308', text: '#A16207', icon: 'users' };
    return { key: 'ok', label: 'Disponible', short: 'Disponible', color: '#16A34A', icon: 'check' };
  }
  function occChip(occ, cap) { const l = occLevel(occ, cap); return `<span class="chip ${l.key}">${icon(l.icon, 's14')}${l.label}</span>`; }

  function demandLevel(n, th) {
    th = th || MS.state().params.umbrales;
    if (n >= th.aglomeracion) return { key: 'lleno', label: 'Aglomeración', gente: 'Aglomeración', color: '#DC2626' };
    if (n >= th.alta) return { key: 'alta', label: 'Demanda alta', gente: 'Mucha gente', color: '#F97316', text: '#C2410C' };
    if (n >= th.moderada) return { key: 'med', label: 'Demanda moderada', gente: 'Varias personas', color: '#EAB308', text: '#A16207' };
    return { key: 'ok', label: 'Demanda baja', gente: 'Poca gente', color: '#16A34A' };
  }

  function fmtEta(sec) {
    if (sec == null || !isFinite(sec)) return { v: '—', u: '', txt: true };
    if (sec < 20) return { v: 'En parada', u: '', txt: true };
    if (sec < 60) return { v: 'Llegando', u: 'menos de 1 min', txt: true };
    return { v: String(Math.round(sec / 60)), u: 'min', txt: false };
  }
  function fmtClock(t) { // t: segundos desde medianoche
    t = Math.floor(t);
    const h = Math.floor(t / 3600) % 24, m = Math.floor(t / 60) % 60;
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
  }
  function fmtClockS(t) { const s = Math.floor(t) % 60; return fmtClock(t) + ':' + String(s).padStart(2, '0'); }
  function fmtDist(m) { return m < 1000 ? `${Math.round(m / 10) * 10} m` : `${(m / 1000).toFixed(1)} km`; }
  function ago(simNow, t) { const d = Math.max(0, simNow - t); return d < 60 ? 'hace instantes' : `hace ${Math.round(d / 60)} min`; }

  function h(html) { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; }
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  const logo = (h = 30) => `<img class="logo-img" src="assets/logo-movespol.png?v=23" alt="MoveSpol" style="height:${h}px"/>`;
  const iso = (h = 24, blanco) => `<img class="iso-img" src="assets/isotipo-movespol${blanco ? '-blanco' : ''}.png?v=23" alt="MoveSpol" style="height:${h}px"/>`;
  const fleetSvg = b => busFleet(b.clase, { puertas: b.puertas, placa: b.placa !== 'Por asociar' ? b.placa : '', numero: { 5096: '29', 5091: '36' }[b.id] });

  MS.ui = { icon, busIso, busFleet, fleetSvg, busTop, occLevel, occChip, demandLevel, fmtEta, fmtClock, fmtClockS, fmtDist, ago, h, esc, logo, iso };
})(window.MS);

(function (MS) {
  document.addEventListener('pointerdown', () => { MS.hold = true; }, true);
  document.addEventListener('pointerup', () => { setTimeout(() => { MS.hold = false; }, 80); }, true);
  document.addEventListener('pointercancel', () => { MS.hold = false; }, true);
})(window.MS);
