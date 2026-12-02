# Third-Party Notices

RF Sentinel is proprietary software of RTG LLC (see LICENSE). Some plugins and dependencies
are distributed under separate open-source licenses.

## Bluetooth Classic SDR Stack

- Path: `rf_platform/plugins/bluetooth-classic`
- License: GPLv3
- Based on: [`bsnet/btsniffer`](https://github.com/bsnet/btsniffer)
- Notes: Distributed as a separate plugin/submodule. The plugin may be used,
  modified, and redistributed under GPLv3. This does not grant rights to the
  proprietary RF Sentinel application itself.

## MapLibre GL JS

- Files: `ui/frontend/vendor/maplibre-gl.js`, `ui/frontend/vendor/maplibre-gl.css` (v5.24.0, unmodified)
- License: BSD 3-Clause, https://github.com/maplibre/maplibre-gl-js/blob/v5.24.0/LICENSE.txt
- Used by: the fleet view (`/fleet`) through `ui/frontend/map.js`.

## Map data and imagery (online services, not shipped)

- Street maps: OpenFreeMap styles and vector tiles (https://openfreemap.org), fetched at view time. Map data
  © OpenStreetMap contributors (ODbL), © OpenMapTiles; the attribution is shown on the map.
- Satellite: NASA GIBS Blue Marble (https://earthdata.nasa.gov/gibs), fetched at view time when "Satellite" is
  chosen. Attribution "Satellite imagery: NASA GIBS / Blue Marble" is shown on the map.
- Without internet access neither is fetched and the maps draw their overlays on a plain background.

## Inter typeface

- Files: `ui/frontend/fonts/InterVariable.woff2`, `ui/frontend/fonts/InterVariable-Italic.woff2` (unmodified)
- License: SIL Open Font License 1.1, copied unmodified as `ui/frontend/fonts/LICENSE-Inter.txt`
- Source: Inter v4.1 by The Inter Project Authors, official release
  https://github.com/rsms/inter/releases/download/v4.1/Inter-4.1.zip (files `web/InterVariable.woff2`,
  `web/InterVariable-Italic.woff2` and `LICENSE.txt` from that archive; nothing else from it is included)
- SHA-256:
  - `Inter-4.1.zip`: `9883fdd4a49d4fb66bd8177ba6625ef9a64aa45899767dde3d36aa425756b11e`
  - `InterVariable.woff2`: `693b77d4f32ee9b8bfc995589b5fad5e99adf2832738661f5402f9978429a8e3`
  - `InterVariable-Italic.woff2`: `e564f652916db6c139570fefb9524a77c4d48f30c92928de9db19b6b5c7a262a`
  - `LICENSE-Inter.txt` (`LICENSE.txt` in the archive): `262481e844521b326f5ecd053e59b98c8b2da78c8ee1bdbb6e8174305e54935a`
- Used by: the web UI (`ui/frontend/theme.css`), served by the dashboard itself so the UI needs no font download
  and works offline.

## Prebuilt SDR libraries (`docker/soapy-build/`)

Unmodified builds of upstream projects, used by the station Docker image:

- `libSoapySDR.so.0.8-3` and headers: SoapySDR, Boost Software License 1.0. Source: https://github.com/pothosware/SoapySDR
- `libbladeRF.so.2`: libbladeRF, GNU LGPL v2.1. Source: https://github.com/Nuand/bladeRF (host/libraries/libbladeRF)
- `libbladeRFSupport.so`: SoapyBladeRF, GNU LGPL v2.1. Source: https://github.com/pothosware/SoapyBladeRF

These libraries remain under their own licenses. You may replace them with your own builds of the same projects.

## Other Dependencies

Runtime dependencies, SDR drivers, system tools, and protocol plugins may have
their own licenses. Review each dependency or plugin repository before
redistribution.

