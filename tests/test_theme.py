"""Shared theme: every dashboard page links theme.css/theme.js, sets the theme before first paint (dark by default)
and carries the same light/dark toggle and sidebar. The theme loads nothing from the network. The sidebar's
commercial-edition items are plain outbound links: no page links to a route this public edition does not have."""
from __future__ import annotations

from pathlib import Path
import re
import unittest

FRONTEND = Path(__file__).resolve().parents[1] / "ui" / "frontend"
PAGES = ("index.html", "fleet.html", "agent.html")
COMMERCIAL_LINKS = {
    "https://rtgspectrum.com/rf-sentinel/#command": "Command",
    "https://rtgspectrum.com/contact/?topic=RF%20Sentinel%20Aircraft%20%28ADS-B%29&amp;source=rf-sentinel-demo-ui": "Aircraft",
    "https://rtgspectrum.com/contact/?topic=RF%20Sentinel%20Model%20Studio&amp;source=rf-sentinel-demo-ui": "Model Studio",
}


def sidebar(text: str) -> str:
    nav = re.search(r'<nav class="rs-side".*?</nav>', text, re.S)
    assert nav is not None
    return nav.group(0)


class ThemeTest(unittest.TestCase):
    def test_every_page_uses_the_shared_theme(self):
        for name in PAGES:
            with self.subTest(page=name):
                text = (FRONTEND / name).read_text()
                head = text.split("</head>", 1)[0]
                self.assertIn('href="/theme.css"', head)
                self.assertIn('src="/theme.js"', head)
                # applied before first paint: an inline script ahead of the stylesheet sets data-theme, dark unless
                # this browser saved "light", and survives storage being unavailable
                prepaint = head.index('data-theme"') if 'data-theme"' in head else head.index("data-theme")
                self.assertLess(prepaint, head.index('href="/theme.css"'))
                self.assertRegex(head, r'(let|var) t(heme)?\s*=\s*"dark"')
                self.assertRegex(head, r"try\s*\{[^}]*localStorage\.getItem\(\"rf-sentinel-theme\"\)")

    def test_every_page_has_the_same_toggle_in_the_same_place(self):
        navs = []
        for name in PAGES:
            with self.subTest(page=name):
                text = (FRONTEND / name).read_text()
                self.assertEqual(text.count("data-rs-theme-toggle"), 1)
                nav = sidebar(text)
                self.assertIn("data-rs-theme-toggle", nav)
                self.assertIn('role="switch"', nav)
                self.assertIn("rs-shell", re.search(r"<body[^>]*>", text).group(0))
                self.assertEqual(nav.count('aria-current="page"'), 2 if name == "fleet.html" else 1)
                navs.append(nav.replace(' aria-current="page"', ""))
        self.assertEqual(len(set(navs)), 1, "the sidebar differs between pages (beyond the current-page mark)")

    def test_theme_files_define_both_themes_and_stay_offline(self):
        css = (FRONTEND / "theme.css").read_text()
        js = (FRONTEND / "theme.js").read_text()
        self.assertIn(':root[data-theme="light"]', css)
        self.assertRegex(css, r":root,\s*:root\[data-theme=\"dark\"\]")   # dark is also the default
        self.assertIn("prefers-reduced-motion", css)
        self.assertIn(":focus-visible", css)
        for text in (css, js):
            self.assertNotRegex(text, r"https?://")
            self.assertNotIn("@import", text)
        self.assertIn("rf-sentinel-theme", js)
        self.assertRegex(js, r"try\s*\{\s*localStorage\.setItem")

    def test_inter_is_vendored_and_referenced(self):
        css = (FRONTEND / "theme.css").read_text()
        faces = re.findall(r"@font-face\s*\{(.*?)\}", css, re.S)
        self.assertEqual(len(faces), 2)
        for face, name in zip(faces, ("InterVariable.woff2", "InterVariable-Italic.woff2")):
            with self.subTest(font=name):
                self.assertIn('font-family: "Inter"', face)
                self.assertIn("font-weight: 100 900", face)
                self.assertIn("font-display: swap", face)
                self.assertIn(f'url("fonts/{name}")', face)          # relative: served by the dashboard itself
                data = (FRONTEND / "fonts" / name).read_bytes()
                self.assertEqual(data[:4], b"wOF2")
        self.assertIn("SIL Open Font License", (FRONTEND / "fonts" / "LICENSE-Inter.txt").read_text())
        root = FRONTEND.parents[1]
        self.assertIn("ui/frontend/fonts/InterVariable.woff2", (root / "THIRD_PARTY_NOTICES.md").read_text())
        # the demo image carries ui/ whole, fonts included
        self.assertIn("COPY ui/", (root / "Dockerfile.demo").read_text())


class CommercialTeaserTest(unittest.TestCase):
    def test_sidebar_lists_the_commercial_items_as_outbound_links(self):
        nav = sidebar((FRONTEND / "index.html").read_text())
        group = re.search(r'<div class="rs-upsell".*?</div>', nav, re.S).group(0)
        links = re.findall(r'<a class="rs-locked" href="([^"]+)" target="_blank" rel="noopener" aria-describedby="([^"]+)">(.*?)</a>', group, re.S)
        self.assertEqual([href for href, _, _ in links], list(COMMERCIAL_LINKS))
        for href, tip, body in links:
            with self.subTest(item=COMMERCIAL_LINKS[href]):
                self.assertIn(COMMERCIAL_LINKS[href], body)
                self.assertIn('class="rs-com"', body)              # the lock + "Commercial" chip
                self.assertIn("Commercial", body)
                self.assertRegex(group, rf'<span hidden id="{tip}">[^<]+</span>')  # the one-line tooltip
        # the public pages come first; the locked group sits below them
        self.assertLess(nav.index('href="/agent"'), nav.index('class="rs-upsell"'))

    def test_no_page_links_to_a_commercial_only_route_or_api(self):
        for name in PAGES:
            with self.subTest(page=name):
                text = (FRONTEND / name).read_text()
                for route in ("/command", "/aircraft", "/models"):
                    self.assertNotRegex(text, rf'href="{route}["/?#]')
                for api in ("/api/license", "/api/command", "/api/models", "/api/adsb"):
                    self.assertNotIn(api, text)

    def test_dashboard_card_is_dismissible_and_remembered(self):
        text = (FRONTEND / "index.html").read_text()
        card = re.search(r'<aside class="edition-card".*?</aside>', text, re.S).group(0)
        self.assertIn('href="https://rtgspectrum.com/rf-sentinel/#evaluation" target="_blank" rel="noopener"', card)
        self.assertIn('id="editionCardClose"', card)
        self.assertRegex(text, r'try\s*\{\s*localStorage\.setItem\("rf-sentinel-edition-card"')
        self.assertNotIn('role="dialog"', card)


if __name__ == "__main__":
    unittest.main()
