#!/usr/bin/env python3
"""Capture timestamped frames of the shipped dashboard during the scripted operator scenario.

Runs inside the validation image, in the backend container's network namespace.
Scenes advance on observed UI state (latestStatus), never on assumed timing.
Usage: walkthrough_browser.py <base_url> <frames_dir>
"""
import json
import os
import sys
import time
from pathlib import Path

from playwright.sync_api import sync_playwright

BEACON = "02:00:00:00:99:01"
STATION = "72:94:11:3B:0C:90"
FIELDLAB = "02:10:7A:00:10:01"
VIEWPORT = {"width": 1600, "height": 900}

# Caption bar and synthetic-replay badge in the dashboard's dark-theme colours (theme.css).
CAPTION_JS = """([step, title, body]) => {
  let el = document.getElementById('walkthroughCaption');
  if (!el) {
    el = document.createElement('div'); el.id = 'walkthroughCaption';
    el.style.cssText = 'position:fixed;bottom:22px;z-index:99999;padding:14px 20px 15px;border-radius:16px;pointer-events:none;' +
      'background:rgba(17,24,58,.97);color:#eef1fb;border:1px solid rgba(160,174,235,.25);' +
      'box-shadow:0 24px 60px -20px rgba(0,0,0,.75);-webkit-backdrop-filter:blur(14px);backdrop-filter:blur(14px);' +
      'font:600 20px/1.3 Inter,system-ui,sans-serif;letter-spacing:-.01em';
    document.body.appendChild(el);
    const badge = document.createElement('div'); badge.id = 'walkthroughBadge';
    badge.textContent = 'SYNTHETIC REPLAY · NO LIVE RF';
    badge.style.cssText = 'position:fixed;top:14px;right:18px;z-index:99999;padding:5px 11px;border-radius:999px;' +
      'background:#0f2a2e;color:#34d399;border:1px solid rgba(52,211,153,.4);' +
      'font:700 11.5px Inter,system-ui,sans-serif;letter-spacing:.08em;pointer-events:none';
    document.body.appendChild(badge);
  }
  // centred over the page content, clear of the sidebar
  const side = document.querySelector('.rs-side'), off = side && innerWidth >= 1200 ? side.getBoundingClientRect().width : 0;
  el.style.left = (off + 32) + 'px'; el.style.right = '32px';
  el.innerHTML = `<span style="display:inline-block;margin-right:10px;padding:2px 9px;border-radius:999px;font-size:13px;` +
    `vertical-align:2px;color:#0b1024;background:linear-gradient(100deg,#8b7cf6,#4fb3f6)">${step}</span>${title}` +
    `<div style="font:400 16px/1.45 Inter,system-ui,sans-serif;color:#a9b1d6;margin-top:5px">${body}</div>`;
}"""

# The recordings show the dashboard in its default dark theme, without the dismissible editions note. Background blur
# is turned off: it looks almost the same on these dark surfaces and software rendering redraws far faster without it,
# so the recording gets more frames per second.
PAGE_SETUP_JS = """try { localStorage.setItem('rf-sentinel-theme', 'dark'); localStorage.setItem('rf-sentinel-edition-card', 'dismissed'); } catch (e) {}
document.addEventListener('DOMContentLoaded', () => {
  const s = document.createElement('style');
  s.textContent = '*, *::before, *::after { -webkit-backdrop-filter: none !important; backdrop-filter: none !important; }';
  document.head.appendChild(s);
});"""


def open_page(playwright, viewport=VIEWPORT):
    """Chromium from the validation image when present, otherwise Playwright's own."""
    chromium = os.getenv("PLAYWRIGHT_CHROMIUM") or ("/usr/bin/chromium" if Path("/usr/bin/chromium").exists() else None)
    browser = playwright.chromium.launch(args=["--no-sandbox"], **({"executable_path": chromium} if chromium else {}))
    page = browser.new_page(viewport=viewport, device_scale_factor=1)
    page.add_init_script(PAGE_SETUP_JS)
    return browser, page

# The dashboard re-renders on every poll, so this is re-applied before each frame.
HIGHLIGHT_JS = """([needle, openSummary]) => {
  document.querySelectorAll('[data-walkthrough-hl]').forEach(e => { e.style.outline = ''; e.removeAttribute('data-walkthrough-hl'); });
  let scope = document.querySelector('#patternAnalyticsOverlay:not([hidden])') || document.getElementById('identityTableWrap');
  if (openSummary) {
    const row = [...scope.querySelectorAll('details')].find(d => d.querySelector('summary')?.textContent.includes(openSummary));
    if (!row) return false;
    row.open = true; scope = row;
  }
  const hits = [...scope.querySelectorAll('tr, article, li, .wifi-topology-list > *, .analytics-list *')]
    .filter(e => e.textContent.includes(needle) && e.children.length);
  const target = hits.sort((a, b) => a.textContent.length - b.textContent.length)[0];
  if (target) {
    target.style.outline = '3px solid var(--warn, #fbbf24)'; target.style.outlineOffset = '2px';
    target.setAttribute('data-walkthrough-hl', '1');
    const box = target.getBoundingClientRect();
    if (box.top < 0 || box.bottom > innerHeight - 110) target.scrollIntoView({block: 'center', behavior: 'instant'});
  }
  return Boolean(target);
}"""


def main():
    base, frames = sys.argv[1], Path(sys.argv[2])
    frames.mkdir(parents=True, exist_ok=True)
    timeline = []
    with sync_playwright() as playwright:
        browser, page = open_page(playwright)
        # The dashboard polls continuously, so wait for its first status rather than network idle.
        page.goto(base, wait_until="domcontentloaded")
        page.wait_for_function("() => typeof latestStatus !== 'undefined' && latestStatus", timeout=30000)
        started = time.monotonic()

        keep = None  # [needle, open-summary] highlight to re-apply each frame

        def frame():
            index = len(timeline)
            if keep:
                page.evaluate(HIGHLIGHT_JS, keep)
            page.screenshot(path=str(frames / f"{index:05d}.jpg"), type="jpeg", quality=85)
            timeline.append(time.monotonic() - started)

        def hold(seconds, until=None, timeout=60):
            """Capture frames for at least `seconds`, and until `until()` holds (bounded)."""
            end = time.monotonic() + seconds
            limit = time.monotonic() + timeout
            while time.monotonic() < end or (until and not until()):
                if time.monotonic() > limit:
                    raise RuntimeError("Scenario state not reached before timeout")
                frame(); time.sleep(0.05)

        def rows():
            return page.evaluate("() => (typeof latestStatus !== 'undefined' && latestStatus?.discovery_table) || []")

        def find(mac):
            return next((r for r in rows() if r.get("mac") == mac or r.get("source_address") == mac), None)

        def caption(step, title, body):
            page.evaluate(CAPTION_JS, [step, title, body])

        def highlight(needle, open_summary=None):
            nonlocal keep
            keep = [needle, open_summary]

        caption("1 / 4", "Baseline", "Recurring entities populate across protocol families from the normal replay path.")
        page.evaluate("""() => fetch('/api/scan/start', {method: 'POST', headers: {'Content-Type': 'application/json'},
                          body: JSON.stringify({mode: 'sentinel', preserve_detections: true})})""")
        page.select_option("#detectionViewSelect", "table")
        hold(11, until=lambda: len(rows()) >= 15)

        page.click("#btleTabBtn"); page.select_option("#detectionViewSelect", "table")
        hold(0.3, until=lambda: find(BEACON) is not None)
        caption("2 / 4", "New entity", "A BLE beacon not present in the baseline appears: “Validation New Beacon”.")
        highlight(BEACON); hold(10)

        page.click("#wifiTabBtn"); page.select_option("#detectionViewSelect", "wifi-map")
        hold(0.3, until=lambda: (find(STATION) or {}).get("bssid") == FIELDLAB)
        caption("3 / 4", "Relationship change",
                "The Telemetry station re-associates from the DemoMesh network to the FieldLab-AP-01 access point.")
        highlight(STATION, "FieldLab-AP-01"); hold(11)

        hold(0.3, until=lambda: float((find(BEACON) or {}).get("last_rssi_dbfs", -120)) > -42)
        keep = None
        page.click("#allTabBtn")
        page.click("#patternAnalyticsBtn")
        caption("4 / 4", "Operator review",
                "Pattern-of-Life flags the new beacon's strong signal for proximity review; baseline recurrence stays intact.")
        highlight("Validation New Beacon"); hold(12)
        browser.close()
    (frames / "timeline.json").write_text(json.dumps(timeline))
    print(json.dumps({"frames": len(timeline), "duration_s": timeline[-1] if timeline else 0}))


if __name__ == "__main__":
    main()
