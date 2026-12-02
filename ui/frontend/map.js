// RF Sentinel maps: the one basemap setup every map page uses (the Fleet demo today), on the shared theme.
//
// Basemaps (the switch is remembered per browser):
//   Street ......... OpenFreeMap vector styles (OpenStreetMap data): its "dark" style recoloured to the theme's navy in
//                    the dark theme, "liberty" in the light theme. A theme change swaps the style in place.
//   Satellite ...... NASA GIBS Blue Marble: a global mosaic with native tiles to zoom 8 only, so it is labelled
//                    "low zoom"; closer in, the imagery is magnified (blurry) rather than missing.
// Not used, on purpose: Google satellite. Its direct tile URLs (the mt*.google.com "vt" endpoints) are only licensed
// through Google's own Maps APIs/SDKs, so this project must not fetch them.
//
// Offline: when a style or its tiles cannot load, the map keeps the theme's map background and still draws every page
// overlay (GeoJSON rings and lines, HTML markers). Labels are HTML, so they never need downloaded fonts. A small
// "Basemap offline" chip says why the background is plain. Basemap errors are handled here, not thrown at the console.
//
// Page API:
//   const m = rsMap.create("map", { center, zoom, pitch, bearing, fitMaxZoom,
//     overlays(map, m) { map.addSource("x", m.geojson("x")); map.addLayer({...}); },  // after every style load
//     points() { return [[lon, lat], ...]; } });                                       // what "Fit" frames
//   await m.ready;  m.setData("x", featureCollection);  m.fit();  m.map  (the maplibregl.Map)
//   rsMap.markerElement({ status, label, kind })   rsMap.popup()   rsMap.popupHtml({ kicker, title, subtitle, rows, status })
(() => {
  const STREET = {
    dark: "https://tiles.openfreemap.org/styles/dark",
    light: "https://tiles.openfreemap.org/styles/liberty",
  };
  const GIBS_TILES = "https://gibs.earthdata.nasa.gov/wmts/epsg3857/best/BlueMarble_NextGeneration/default/default/GoogleMapsCompatible_Level8/{z}/{y}/{x}.jpeg";
  const GIBS_ATTRIBUTION = "Satellite imagery: NASA GIBS / Blue Marble";
  const KEY = "rf-sentinel-basemap";
  const BASEMAPS = [["street", "Street", ""], ["satellite", "Satellite", "low zoom"]];
  const FETCH_TIMEOUT_MS = 8000;

  const esc = (v) => String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const theme = () => (window.rsTheme ? rsTheme.get() : document.documentElement.dataset.theme === "light" ? "light" : "dark");
  const token = (name, fallback) => (window.rsTheme && rsTheme.token(name)) || fallback;
  function savedBasemap() {
    try { const v = localStorage.getItem(KEY); return v === "satellite" ? "satellite" : "street"; } catch (e) { return "street"; }
  }
  function saveBasemap(v) {
    try { localStorage.setItem(KEY, v); } catch (e) { /* no storage: the choice lasts this page */ }
  }

  // ---- colours: parse the CSS colour strings MapLibre styles use, and mix them --------------------------------------
  function parseColor(s) {
    if (typeof s !== "string") return null;
    const t = s.trim().toLowerCase();
    let m = t.match(/^#([0-9a-f]{3,8})$/);
    if (m) {
      let h = m[1];
      if (h.length === 3 || h.length === 4) h = h.split("").map((c) => c + c).join("");
      if (h.length !== 6 && h.length !== 8) return null;
      return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16), h.length === 8 ? parseInt(h.slice(6), 16) / 255 : 1];
    }
    m = t.match(/^rgba?\(([^)]+)\)$/);
    if (m) {
      const p = m[1].split(/[\s,/]+/).filter(Boolean).map(Number);
      return p.length >= 3 && p.every(Number.isFinite) ? [p[0], p[1], p[2], p.length > 3 ? p[3] : 1] : null;
    }
    m = t.match(/^hsla?\(([^)]+)\)$/);
    if (m) {
      const p = m[1].split(/[\s,/]+/).filter(Boolean).map((x) => parseFloat(x));
      if (p.length < 3 || !p.every(Number.isFinite)) return null;
      const [h, sat, l] = [((p[0] % 360) + 360) % 360, p[1] / 100, p[2] / 100];
      const k = (n) => (n + h / 30) % 12, a = sat * Math.min(l, 1 - l);
      const f = (n) => 255 * (l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1))));
      return [f(0), f(8), f(4), p.length > 3 ? p[3] : 1];
    }
    return null;
  }
  const mix = (a, b, t) => [0, 1, 2].map((i) => a[i] + (b[i] - a[i]) * t);
  const rgba = (c, alpha) => `rgba(${Math.round(c[0])},${Math.round(c[1])},${Math.round(c[2])},${+alpha.toFixed(3)})`;
  const lum = (c) => (0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]) / 255;

  // OpenFreeMap's dark style is neutral grey on black. Re-tint it onto the theme: its darkest values become the map
  // background (navy), lighter values move toward the muted text colour, water leans to the info blue. Every colour
  // string in the paint properties is mapped, including the ones inside zoom expressions.
  function tintDark(style) {
    const bg = parseColor(token("--map-bg", "#0d1430")) || [13, 20, 48, 1];
    const top = parseColor(token("--muted", "#a9b1d6")) || [169, 177, 214, 1];
    const info = parseColor(token("--info", "#6cb8ff")) || [108, 184, 255, 1];
    const deep = mix(bg, [0, 0, 0], 0.35);
    const ramp = (c, text) => {
      const t = Math.max(0, Math.min(1, (lum(c) - 0.045) / (text ? 0.33 : 0.42)));
      return mix(bg, top, t * (text ? 1 : 0.75));
    };
    const walk = (v, layer, prop) => {
      if (Array.isArray(v)) return v.map((x) => walk(x, layer, prop));
      if (v && typeof v === "object") { const o = {}; for (const k of Object.keys(v)) o[k] = walk(v[k], layer, prop); return o; }
      const c = parseColor(v);
      if (!c) return v;
      if (prop.endsWith("halo-color")) return rgba(deep, c[3]);
      if (/^water/.test(layer.id) && !prop.startsWith("text")) return rgba(mix(deep, info, 0.12), c[3]);
      return rgba(ramp(c, prop.startsWith("text")), c[3]);
    };
    for (const layer of style.layers || []) {
      if (!layer.paint) continue;
      for (const prop of Object.keys(layer.paint)) if (/color$/.test(prop)) layer.paint[prop] = walk(layer.paint[prop], layer, prop);
      if (layer.id === "background") layer.paint["background-color"] = token("--map-bg", "#0d1430");
    }
    return style;
  }

  // ---- styles ------------------------------------------------------------------------------------------------------
  const cache = {};
  function fetchJson(url) {
    if (!cache[url]) {
      const ctl = typeof AbortController === "function" ? new AbortController() : null;
      const timer = ctl && setTimeout(() => ctl.abort(), FETCH_TIMEOUT_MS);
      cache[url] = fetch(url, { signal: ctl && ctl.signal, credentials: "omit" })
        .then((r) => { if (!r.ok) throw new Error(`HTTP ${r.status}`); return r.json(); })
        .finally(() => timer && clearTimeout(timer));
      cache[url].catch(() => { delete cache[url]; });  // a later try (theme flip, reload) asks again
    }
    return cache[url];
  }
  let gibsProbe = null;
  function probeGibs() {
    // one small request before handing MapLibre a whole tile pyramid it cannot fetch
    if (!gibsProbe) {
      const ctl = typeof AbortController === "function" ? new AbortController() : null;
      const timer = ctl && setTimeout(() => ctl.abort(), FETCH_TIMEOUT_MS);
      gibsProbe = fetch(GIBS_TILES.replace("{z}", "0").replace("{y}", "0").replace("{x}", "0"), { signal: ctl && ctl.signal, credentials: "omit" })
        .then((r) => { if (!r.ok) throw new Error(`HTTP ${r.status}`); })
        .finally(() => timer && clearTimeout(timer));
      gibsProbe.catch(() => { gibsProbe = null; });
    }
    return gibsProbe;
  }
  const background = () => ({ id: "rs-bg", type: "background", paint: { "background-color": token("--map-bg", "#0d1430") } });
  const plainStyle = () => ({ version: 8, sources: {}, layers: [background()] });
  function satelliteStyle() {
    return {
      version: 8,
      sources: {
        "nasa-blue-marble": { type: "raster", tiles: [GIBS_TILES], tileSize: 256, minzoom: 0, maxzoom: 8, attribution: GIBS_ATTRIBUTION },
      },
      layers: [background(), { id: "nasa-blue-marble", type: "raster", source: "nasa-blue-marble",
        paint: { "raster-fade-duration": 120, "raster-resampling": "linear", "raster-saturation": -0.08 } }],
    };
  }
  async function styleFor(basemap) {
    if (basemap === "satellite") { await probeGibs(); return satelliteStyle(); }
    const dark = theme() !== "light";
    const json = JSON.parse(JSON.stringify(await fetchJson(dark ? STREET.dark : STREET.light)));
    return dark ? tintDark(json) : json;
  }

  // ---- markers and popups ------------------------------------------------------------------------------------------
  // <div class="rsm-mk {status} {kind}"><span class="rsm-dot"></span><span class="rsm-label">…</span></div>
  // status: online | stale | offline | sim | tasked | info ; kind: "" (dot) | "label" (label only)
  function markerElement({ status = "", label = "", kind = "", cls = "" } = {}) {
    const el = document.createElement("div");
    el.className = `rsm-mk ${status} ${kind} ${cls}`.replace(/\s+/g, " ").trim();
    el.innerHTML = `${kind === "label" ? "" : '<span class="rsm-dot"></span>'}<span class="rsm-label"></span>`;
    el.querySelector(".rsm-label").textContent = label;
    return el;
  }
  function popupHtml({ kicker = "", title = "", subtitle = "", rows = [], status = "" } = {}) {
    const fields = rows.filter(([, v]) => v !== undefined && v !== null && v !== "")
      .map(([k, v]) => `<div class="rsm-field"><span>${esc(k)}</span><strong>${esc(v)}</strong></div>`).join("");
    return `<div class="rsm-pop ${esc(status)}"><div class="rsm-kicker">${esc(kicker)}</div><div class="rsm-title">${esc(title)}</div>` +
      (subtitle ? `<div class="rsm-sub">${esc(subtitle)}</div>` : "") + (fields ? `<div class="rsm-grid">${fields}</div>` : "") + "</div>";
  }
  const popup = (opts = {}) => new maplibregl.Popup({ closeButton: true, closeOnClick: true, focusAfterOpen: false, maxWidth: "320px", offset: 16,
    className: "rsm-popup", ...opts });

  // ---- the control bar: basemap switch, fit, offline chip -----------------------------------------------------------
  const FIT_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" aria-hidden="true">' +
    '<path d="M4 9V5.5A1.5 1.5 0 0 1 5.5 4H9M15 4h3.5A1.5 1.5 0 0 1 20 5.5V9M20 15v3.5a1.5 1.5 0 0 1-1.5 1.5H15M9 20H5.5A1.5 1.5 0 0 1 4 18.5V15"/>' +
    '<circle cx="12" cy="12" r="2.6"/></svg>';
  class Bar {
    constructor(h) { this.h = h; }
    onAdd() {
      const el = this.el = document.createElement("div");
      el.className = "maplibregl-ctrl rsm-bar";
      el.innerHTML = `<div class="rsm-seg" role="group" aria-label="Basemap">${BASEMAPS.map(([v, name, note]) =>
        `<button type="button" data-basemap="${v}" aria-pressed="false" title="${v === "satellite" ? "NASA Blue Marble satellite mosaic: sharp to zoom 8, magnified beyond" : "Street map (OpenStreetMap data via OpenFreeMap)"}">${name}${note ? ` <small>(${note})</small>` : ""}</button>`).join("")}</div>` +
        `<button type="button" class="rsm-fit" aria-label="Fit the map to the data" title="Fit the map to the data">${FIT_ICON}</button>` +
        `<span class="rsm-offline" hidden title="Map tiles could not load. Markers and overlays are still drawn.">Basemap offline</span>`;
      el.addEventListener("click", (e) => {
        const b = e.target.closest("button");
        if (!b) return;
        if (b.dataset.basemap) this.h.setBasemap(b.dataset.basemap);
        else if (b.classList.contains("rsm-fit")) this.h.fit();
      });
      this.sync();
      return el;
    }
    onRemove() { this.el.remove(); }
    sync() {
      if (!this.el) return;
      for (const b of this.el.querySelectorAll("[data-basemap]")) b.setAttribute("aria-pressed", String(b.dataset.basemap === this.h.basemap));
      this.el.querySelector(".rsm-offline").hidden = !this.h.offline;
    }
  }

  // ---- the map -----------------------------------------------------------------------------------------------------
  function create(container, opts = {}) {
    const el = typeof container === "string" ? document.getElementById(container) : container;
    const data = {};
    const BASEMAP_SOURCES = new Set(["nasa-blue-marble", "openmaptiles", "ne2_shaded"]);
    let seq = 0, readyResolve;
    const h = {
      basemap: savedBasemap(),
      offline: false,
      ready: new Promise((res) => { readyResolve = res; }),
      geojson: (id) => ({ type: "geojson", data: data[id] || { type: "FeatureCollection", features: [] } }),
      setData(id, fc) {
        data[id] = fc;
        const src = h.map.getSource(id);
        if (src) src.setData(fc);
      },
      setBasemap(v) {
        if (v === h.basemap) return;
        h.basemap = v === "satellite" ? "satellite" : "street";
        saveBasemap(h.basemap);
        bar.sync();
        load();
      },
      fit(o = {}) {
        const pts = (opts.points ? opts.points() : []).filter((p) => p && Number.isFinite(p[0]) && Number.isFinite(p[1]));
        if (!pts.length) return;
        const duration = o.duration ?? 600, maxZoom = o.maxZoom ?? opts.fitMaxZoom ?? 16;
        if (pts.length === 1) { h.map.easeTo({ center: pts[0], zoom: Math.max(h.map.getZoom(), Math.min(maxZoom, 15)), duration }); return; }
        const b = new maplibregl.LngLatBounds();
        pts.forEach((p) => b.extend(p));
        const c = h.map.getContainer(), pad = Math.round(Math.max(24, Math.min(80, Math.min(c.clientWidth, c.clientHeight) * 0.14)));
        h.map.fitBounds(b, { padding: { top: pad + (o.topPad ?? 44), bottom: pad, left: pad, right: pad }, maxZoom, duration });
      },
    };
    const map = h.map = new maplibregl.Map({
      container: el, style: plainStyle(), center: opts.center || [0, 20], zoom: opts.zoom ?? 2, pitch: opts.pitch || 0,
      bearing: opts.bearing || 0, attributionControl: { compact: true }, maxPitch: 60,
    });
    const bar = new Bar(h);
    map.addControl(bar, "top-right");
    map.addControl(new maplibregl.NavigationControl({ visualizePitch: true }), "bottom-right");

    const setOffline = (v) => { if (h.offline !== v) { h.offline = v; bar.sync(); } };
    // Basemap failures (style, tiles, sprite, glyphs) mark the basemap offline; overlays keep drawing. Handling the
    // event here also stops MapLibre printing each failed tile as a console error.
    let tileErrors = 0;
    map.on("error", (e) => {
      const src = e && e.sourceId;
      if (!src || BASEMAP_SOURCES.has(src)) { if (++tileErrors >= 3) setOffline(true); return; }
      console.warn("map:", (e && e.error && e.error.message) || e);
    });
    map.on("data", (e) => { if (e.dataType === "source" && e.tile && BASEMAP_SOURCES.has(e.sourceId)) { tileErrors = 0; setOffline(false); } });
    // an icon a street style names but its sprite lacks: draw nothing instead of warning on every frame
    map.on("styleimagemissing", (e) => {
      try { if (!map.hasImage(e.id)) map.addImage(e.id, { width: 1, height: 1, data: new Uint8Array(4) }); } catch (err) { /* ignore */ }
    });
    map.on("style.load", () => {
      try { if (opts.overlays) opts.overlays(map, h); } catch (err) { console.warn("map overlays:", err); }
      readyResolve(h);
      // on a narrow map the attribution starts folded into its (i) button, so it does not cover the legend
      map.once("idle", () => {
        if (el.clientWidth >= 640) return;
        for (const a of el.querySelectorAll(".maplibregl-ctrl-attrib.maplibregl-compact")) { a.classList.remove("maplibregl-compact-show"); a.removeAttribute("open"); }
      });
    });

    async function load() {
      const mine = ++seq;
      let style;
      try { style = await styleFor(h.basemap); tileErrors = 0; setOffline(false); }
      catch (e) { style = plainStyle(); setOffline(true); }
      if (mine !== seq) return;  // a newer switch (theme or basemap) won
      map.setStyle(style, { diff: false });
    }
    window.addEventListener("rs:themechange", load);
    load();
    instances.push(h);
    return h;
  }

  const instances = [];  // every map on the page (handy from the console and for page tests)
  window.rsMap = { create, markerElement, popupHtml, popup, esc, instances };
})();
