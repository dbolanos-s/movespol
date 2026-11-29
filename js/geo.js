/* Utilidades geográficas — MoveSpol */
window.MS = window.MS || {};
(function (MS) {
  const R = 6371000;
  const rad = d => d * Math.PI / 180;

  function dist(a, b) {
    const dLat = rad(b[0] - a[0]);
    const dLon = rad(b[1] - a[1]);
    const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a[0])) * Math.cos(rad(b[0])) * Math.sin(dLon / 2) ** 2;
    return 2 * R * Math.asin(Math.sqrt(h));
  }

  function bearing(a, b) {
    const y = Math.sin(rad(b[1] - a[1])) * Math.cos(rad(b[0]));
    const x = Math.cos(rad(a[0])) * Math.sin(rad(b[0])) - Math.sin(rad(a[0])) * Math.cos(rad(b[0])) * Math.cos(rad(b[1] - a[1]));
    return (Math.atan2(y, x) * 180 / Math.PI + 360) % 360;
  }

  /** Prepara una polilínea: distancias acumuladas y longitud total. */
  function prepLine(coords) {
    const cum = [0];
    for (let i = 1; i < coords.length; i++) cum.push(cum[i - 1] + dist(coords[i - 1], coords[i]));
    return { coords, cum, length: cum[cum.length - 1] };
  }

  /** Punto y rumbo a una distancia s a lo largo de la línea (con vuelta en circuitos). */
  function pointAt(line, s) {
    const L = line.length;
    s = ((s % L) + L) % L;
    const { cum, coords } = line;
    let lo = 0, hi = cum.length - 1;
    while (lo < hi - 1) { const mid = (lo + hi) >> 1; if (cum[mid] <= s) lo = mid; else hi = mid; }
    const seg = cum[hi] - cum[lo] || 1;
    const t = (s - cum[lo]) / seg;
    const a = coords[lo], b = coords[hi];
    return { lat: a[0] + (b[0] - a[0]) * t, lon: a[1] + (b[1] - a[1]) * t, heading: bearing(a, b) };
  }

  /** Proyecta un punto sobre la línea; devuelve la distancia s más cercana. */
  function project(line, p) {
    let best = { d: Infinity, s: 0 };
    const { coords, cum } = line;
    const k = Math.cos(rad(p[0]));
    for (let i = 1; i < coords.length; i++) {
      const a = coords[i - 1], b = coords[i];
      const ax = a[1] * k, ay = a[0], bx = b[1] * k, by = b[0], px = p[1] * k, py = p[0];
      const dx = bx - ax, dy = by - ay;
      const len2 = dx * dx + dy * dy || 1e-12;
      let t = ((px - ax) * dx + (py - ay) * dy) / len2;
      t = Math.max(0, Math.min(1, t));
      const q = [ay + dy * t, (ax + dx * t) / k];
      const d = dist(p, q);
      if (d < best.d) best = { d, s: cum[i - 1] + (cum[i] - cum[i - 1]) * t };
    }
    return best;
  }

  /** Sub-polilínea entre s0 y s1 (para resaltar tramos). */
  function slice(line, s0, s1) {
    const out = [];
    const step = 15;
    for (let s = s0; s <= s1; s += step) { const p = pointAt(line, s); out.push([p.lat, p.lon]); }
    const e = pointAt(line, s1); out.push([e.lat, e.lon]);
    return out;
  }

  MS.geo = { dist, bearing, prepLine, pointAt, project, slice };
})(window.MS);
