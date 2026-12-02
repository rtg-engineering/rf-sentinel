"""Maps: every map page uses the shared map module (/map.js + /map.css) on the vendored MapLibre. Basemaps are
OpenFreeMap (street) and NASA GIBS Blue Marble (satellite); no Esri/ArcGIS and no direct Google tile URLs anywhere in
the web UI. The theme files stay free of map URLs."""
from __future__ import annotations

from pathlib import Path
import re
import unittest

FRONTEND = Path(__file__).resolve().parents[1] / "ui" / "frontend"
ROOT = FRONTEND.parents[1]
MAP_PAGES = ("fleet.html",)
TEXT_SUFFIXES = {".html", ".js", ".css", ".json", ".svg", ".txt", ".md"}


def frontend_texts():
    for path in sorted(FRONTEND.rglob("*")):
        if path.is_file() and path.suffix.lower() in TEXT_SUFFIXES:
            yield path, path.read_text(errors="replace")


class MapModuleTest(unittest.TestCase):
    def test_map_pages_load_the_shared_module_after_maplibre(self):
        for name in MAP_PAGES:
            with self.subTest(page=name):
                text = (FRONTEND / name).read_text()
                head = text.split("</head>", 1)[0]
                self.assertIn('href="/vendor/maplibre-gl.css"', head)
                self.assertIn('href="/map.css"', head)
                self.assertLess(text.index('src="/vendor/maplibre-gl.js"'), text.index('src="/map.js"'))
                self.assertIn("rsMap.create(", text)
                self.assertNotIn("new maplibregl.Map(", text)       # one place builds maps: map.js

    def test_only_map_pages_load_maplibre(self):
        for path in FRONTEND.glob("*.html"):
            with self.subTest(page=path.name):
                self.assertEqual("maplibre-gl.js" in path.read_text(), path.name in MAP_PAGES)

    def test_basemaps(self):
        js = (FRONTEND / "map.js").read_text()
        self.assertIn("https://tiles.openfreemap.org/styles/dark", js)
        self.assertIn("https://tiles.openfreemap.org/styles/liberty", js)
        self.assertIn("https://gibs.earthdata.nasa.gov/wmts/epsg3857/best/BlueMarble_NextGeneration/", js)
        self.assertIn("Satellite imagery: NASA GIBS / Blue Marble", js)
        self.assertRegex(js, r"maxzoom: 8\b")
        # satellite is the default basemap (a saved "street" choice is kept), with no "low zoom" label
        self.assertIn('return v === "street" ? "street" : "satellite"', js)
        self.assertNotIn("low zoom", js.split("const BASEMAPS", 1)[1].split("\n", 1)[0])
        # the basemap choice is remembered per browser and survives storage being unavailable
        self.assertRegex(js, r"try\s*\{\s*const v = localStorage\.getItem\(KEY\)")
        self.assertRegex(js, r"try\s*\{\s*localStorage\.setItem\(KEY")
        # a theme change swaps the style and re-adds the page overlays after it loads
        self.assertIn('addEventListener("rs:themechange"', js)
        self.assertIn('map.on("style.load"', js)
        # offline: a plain background style and handled map errors
        self.assertIn("plainStyle()", js)
        self.assertIn('map.on("error"', js)
        # Google's direct tile endpoints are not licensed for this use: explained, never fetched
        self.assertIn("Google", js)

    def test_no_esri_or_arcgis_anywhere_in_the_web_ui(self):
        for path, text in frontend_texts():
            with self.subTest(file=str(path.relative_to(FRONTEND))):
                self.assertIsNone(re.search(r"arcgis|esri", text, re.I))

    def test_no_esri_or_arcgis_tile_urls_in_the_docs(self):
        for path in [ROOT / "README.md", ROOT / "THIRD_PARTY_NOTICES.md", *sorted((ROOT / "docs").rglob("*.md"))]:
            with self.subTest(file=str(path.relative_to(ROOT))):
                self.assertIsNone(re.search(r"https?://[^\s)]*(arcgis|esri)", path.read_text(errors="replace"), re.I))

    def test_no_direct_google_tile_urls(self):
        for path, text in frontend_texts():
            with self.subTest(file=str(path.relative_to(FRONTEND))):
                self.assertIsNone(re.search(r"https?://(mt\d*|khms?\d*)\.google(apis)?\.com", text, re.I))

    def test_map_urls_stay_out_of_the_theme(self):
        for name in ("theme.css", "theme.js", "map.css"):
            with self.subTest(file=name):
                text = (FRONTEND / name).read_text()
                self.assertNotRegex(text, r"https?://")
                self.assertNotIn("openfreemap", text)
                self.assertNotIn("gibs", text)


if __name__ == "__main__":
    unittest.main()
