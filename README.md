# RF Sentinel

![Python](https://img.shields.io/badge/Python-RF%20Platform-blue)
![SDR](https://img.shields.io/badge/SDR-IQ%20Streaming-green)
![Protocols](https://img.shields.io/badge/Protocols-BLE%20%7C%20BTC%20%7C%20WiFi%20%7C%20Zigbee%20%7C%20Sub--GHz-orange)
![Events](https://img.shields.io/badge/Data-Normalized%20RF%20Events-blueviolet)
![Passive](https://img.shields.io/badge/Mode-Passive%20by%20design-2ea44f)

**Passive RF intelligence: know what is transmitting around you, what changed, and the evidence behind it.**

RF Sentinel listens across Bluetooth, WiFi, Zigbee/802.15.4, TPMS and other sub-GHz activity, and wider SDR-observed bands. It turns raw signals into one picture of the devices in your environment, learns what normal looks like, and explains changes with evidence an engineer can check.

**[Request a demo or evaluation license →](https://rtgspectrum.com/contact/?topic=RF%20Sentinel%20demo%20or%20evaluation&source=github-rf-sentinel)** · [Editions and SDK](#editions-and-sdk) · [Assessment pilot](docs/pilot.md) · [Evaluation guide](docs/evaluation.md) · [Try it without hardware](#try-it-yourself) · [Product page](https://rtgspectrum.com/rf-sentinel/)

![RF Sentinel Analyst: baseline, change, investigate, explain, evidence](docs/media/rf-sentinel-analyst-walkthrough.gif)

<sub>Shipped dashboard on synthetic replay: set a baseline, new activity arrives, the Analyst explains what changed and links each finding to the detections behind it.</sub>

**On this page:** [Why](#why-teams-use-rf-sentinel) · [Who it is for](#who-it-is-for) · [What you get](#what-you-get) · [How it works](#how-it-works) · [Compare](#how-it-compares) · [Proof](#proven-with-evidence) · [Tour](#product-tour) · [Try it](#try-it-yourself) · [Editions and SDK](#editions-and-sdk) · [Work with RTG](#working-with-rtg) · [Technical reference](#technical-reference)

## Why teams use RF Sentinel

- **View supported wireless detections in one place.** Bluetooth, WiFi, Zigbee, TPMS, sub-GHz, and more are combined into a single picture, instead of a separate tool per protocol. [Protocol status](docs/evaluation.md#5-hardware-and-protocol-status) shows what is documented live and what is demonstrated in replay.
- **Know what is normal.** RF Sentinel learns which devices recur and when, so the unusual stands out.
- **Understand what changed, with proof.** The Analyst explains each change, cites the detections behind it, and weighs benign and sensor-fault explanations before suspicious ones.
- **Trust the numbers.** Performance claims come from published, reproducible measurements.
- **Stay passive.** The core product only listens.

## Who it is for

- **Facility and campus security teams** who need to know which wireless devices are normally present, and when something new or out of pattern appears.
- **Test ranges, labs, and RF engineering teams** that need repeatable, evidence-backed observation of a controlled environment.
- **Field survey and assessment teams** characterizing the wireless environment at a site.
- **Defense and government programs** that need passive RF awareness and auditable reporting.
- **Integrators and OEMs** adding multi-protocol RF awareness to their own sensors, platforms, or products.

## What you get

| Capability | What it does |
|---|---|
| **Sense** | Live receivers for BLE (channels 37–39), Bluetooth Classic (79 channels; 60 MHz bank capture on bladeRF), Zigbee/802.15.4, and sub-GHz/TPMS, with per-protocol SDR assignment and time-slicing. |
| **Normalize** | Every observation becomes a normalized RF event, regardless of receiver or protocol. |
| **Track** | Entity resolution and identity tracking: Bluetooth Classic LAP/UAP, BLE metadata and manufacturers, WiFi AP/station topology, recurring TPMS IDs. |
| **Understand** | Pattern-of-life: weekly and weekend recurrence, normal baselines, anomaly triage, strong-signal proximity review. |
| **Investigate** | The read-only Analyst finds new and missing devices, relationship and signal changes, and silent sensors. Each finding has cited evidence, ranked explanations, and proposed next steps. |
| **Monitor** | Bounded missions: scheduled read-only assessments, follow-ups ranked by expected information gain, and an independent policy engine. Anything beyond read-only needs a named operator's approval bound to the exact proposal. Execution is currently simulated. |
| **Remember** | Append-only environment memory: versioned baselines, "what changed since the last assessment", operator notes that never rewrite evidence, and assessments that can be re-verified later. |
| **Prove** | Validation harness, published result card, verifiable evidence bundles, and recorded walkthroughs of the shipped dashboard. |
| **Operate** | Describe a collection mission in plain language: "sweep for trackers for 2 minutes; if you find any, watch them and alert me if one stays 3 minutes; then survey cell towers for 90 seconds". The operator agent plans it as find / filter / when → do steps (up to 6), as a standing watch ("every 30 minutes") or for a set time ("from 10pm to 6am"). It shows the plan in one sentence and checks it can run here. Then it picks receivers, corrects gain, runs the decoders and the BLE, Bluetooth Classic, Zigbee, TPMS or cellular-modem survey, and acts on its rules: alert, tag, record IQ, follow up. Every action passes a permission gateway (observe, approval required, passive auto) and is audited; callers sign in with operator, viewer or approver roles. Receive-only; run on real receivers in a single-site session. Planner scores: [`docs/validation/planner-scorecard.json`](docs/validation/planner-scorecard.json). See [`docs/agent.md`](docs/agent.md). |
| **Integrate** | Docker packaging, a protocol plugin model, a JSON status API, and an optional LLM provider (local or cloud) behind the same read-only tools and checks. |

## How it works

```mermaid
flowchart LR
    A[SDRs and receivers<br/>BLE · BT Classic · WiFi<br/>Zigbee · TPMS · sub-GHz] --> B[Normalize<br/>one RF event model]
    B --> C[Track<br/>entities, identities,<br/>WiFi topology]
    C --> D[Understand<br/>pattern-of-life baselines<br/>and anomalies]
    D --> E[Investigate<br/>Analyst: evidence-cited<br/>findings, ranked explanations]
    E --> F[Report<br/>dashboard, HTML/JSON,<br/>evidence bundles]
```

1. **Sense.** Protocol receivers run on SDR front ends such as bladeRF and HackRF. Each protocol can have its own radio, or share one by time-slicing.
2. **Normalize.** Every observation becomes the same kind of RF event, whatever receiver or protocol produced it.
3. **Track.** Events resolve into entities: devices, access points and their stations, Bluetooth identities, and tire sensors.
4. **Understand.** Pattern-of-life analytics learn recurrence and flag what is out of pattern.
5. **Investigate.** The Analyst compares the current state with a baseline using read-only tools, checks sensor health before calling anything missing, and re-checks every cited value in code. It proposes next steps and never executes them.
6. **Report.** Results appear in the dashboard, with drill-down to the underlying detections, and as HTML/JSON reports and checksummed evidence bundles.

## How it compares

| | RF Sentinel | Kismet | Nzyme |
|---|---|---|---|
| Best for | Explaining what changed, with verifiable evidence | Broadest passive capture across radios | WiFi/Bluetooth/Ethernet threat detection |
| Price | Commercial license; evaluations quoted | Free, open source | Free (SSPL) |
| Baseline of known devices | ✓ | ✓ | ✓ |
| Investigation report explaining each change | ✓ | Not stated | Not stated |
| Every claim cites evidence, re-checked by code | ✓ | Not stated | Not stated |
| Separates a failed sensor from departed devices | ✓ | Not stated | Not stated |

Kismet supports far more hardware and is the better choice for broad capture. RF Sentinel's difference is evidence-backed investigation. Competitor facts come from their public pages, read 2026-11-25; "Not stated" means we found no such claim. See the [full comparison, method, and sources](docs/comparison.md).

## Proven, with evidence

Every published number comes from a captured run. Nothing is entered by hand.

| Measured on commit `986956f` (300 s × 3 runs, synthetic replay) | Result |
|---|---|
| Events accepted / rejected / dropped | 9,000 / 0 / 0 |
| Event-to-API visibility latency, P50 / P95 / P99 | 15 / 55 / 95 ms |
| Latency drift over a run (P95, first third to last third) | 4.3 ms |
| Repeated runs produce identical conclusions | Yes |
| Backend SIGKILL and restart: healthy again / rebuilt state matches | ≈1.5 s / Yes |

![RF Sentinel validation result card](docs/media/rf-sentinel-validation-card.png)

Reproduce it with `./scripts/validate_demo.sh`. Verify the published bundle without Docker with `python3 scripts/verify_evidence_bundle.py <bundle>.tar.gz`; the bundle is attached to the [`validation-986956f` release](https://github.com/rtg-engineering/rf-sentinel/releases/tag/validation-986956f). The full result is in [JSON](docs/validation/latest-public-result.json), and the methodology and limits are in [`docs/validation.md`](docs/validation.md).

### Analyst evaluation

The Analyst is scored on held-out scenarios: a new device, an access-point outage, a receiver outage, and a quiet control where nothing changes. Ground truth is held separately from the evidence the Analyst sees.

| Measured on commit `b534cbd` | Deterministic | LLM-assisted (`gpt-6-astra`) |
|---|---|---|
| Scenario runs passed | 4 / 4 | 12 / 12 (3 runs each) |
| Expected changes found | 6 / 6 | 18 / 18 |
| False findings on the quiet control and other scenarios | 0 | 0 |
| Unsupported findings | 0 of 13 | 0 of 36 |
| Citations re-checked by code | 74 | 361 |
| Actions executed | 0 | 0 |
| Same findings on every run | Yes | Yes |
| Mean model tokens per investigation | n/a | ≈27k |

On these scenarios the deterministic analyst detects everything the LLM does. It needs no model, and it is what the dashboard runs. The optional LLM path writes richer, more heavily cited explanations through the same read-only tools and checks. The scenario set is small, so these results show behavior on known cases, not a general accuracy rate. Reproduce them with `python3 scripts/analyst_scorecard.py`. The full result is in [JSON](docs/validation/analyst-scorecard.json).

![RF Sentinel Analyst scorecard](docs/media/rf-sentinel-analyst-scorecard.png)

These results measure the platform on synthetic replay. They do not measure live RF decoder accuracy, receiver sensitivity, or performance in an uncontrolled environment. Those are characterized per deployment.

## Product tour

**Operator agent: one request, a whole mission.** A three-step mission is typed in plain language, planned, refined in words ("also tag them as suspect"), run, and asked about afterwards. Recorded on **simulated receivers** ([MP4](docs/media/rf-sentinel-agent-playbook.mp4); see [`docs/agent.md`](docs/agent.md)).

![RF Sentinel operator agent: plan, refine, run and ask about a three-step mission (simulated receivers)](docs/media/rf-sentinel-agent-playbook.gif)

**Operator walkthrough.** Baseline, a new entity, a changed AP relationship, and pattern-of-life review, in about 50 seconds ([MP4](docs/media/rf-sentinel-operator-walkthrough.mp4)).

![RF Sentinel operator walkthrough](docs/media/rf-sentinel-operator-walkthrough.gif)

**Dark and light themes.** Every page shares one theme, dark by default, with a light theme one click away in the sidebar; the choice is remembered per browser.

| Dashboard, dark theme | Dashboard, light theme |
|---|---|
| [![RF Sentinel dashboard in the dark theme on the public demo replay](docs/media/rf-sentinel-public-demo-dashboard.png)](docs/media/rf-sentinel-public-demo-dashboard.png) | [![RF Sentinel dashboard in the light theme on the public demo replay](docs/media/rf-sentinel-dashboard-light.png)](docs/media/rf-sentinel-dashboard-light.png) |

**Fleet map (simulated) and the commercial edition.** The Fleet view plays a scripted scenario: synthetic nodes and devices, no radio used ([GIF](docs/media/rf-sentinel-fleet-simulated.gif) · [MP4](docs/media/rf-sentinel-fleet-simulated.mp4)). Maps use OpenFreeMap street styles (OpenStreetMap data) or NASA Blue Marble satellite imagery, follow the theme, and still draw every marker offline.

| Fleet map (simulated) | Commercial edition: RF Sentinel Command |
|---|---|
| [![RF Sentinel simulated fleet map: nodes, fixes and uncertainty circles](docs/media/rf-sentinel-fleet-map.png)](docs/media/rf-sentinel-fleet-map.png) | [![RF Sentinel Command hub from the commercial edition, with fixture data](docs/media/rf-sentinel-command-commercial-edition.png)](docs/media/rf-sentinel-command-commercial-edition.png) |

<sub>Right: the Command hub from the commercial edition, shown with fixture data. It is not part of this repository; Command is in commercial development. See [About Command](https://rtgspectrum.com/rf-sentinel/#command).</sub>

| Public demo replay | Detection table population | WiFi AP / station topology |
|---|---|---|
| [![RF Sentinel public demo replay dashboard](docs/media/rf-sentinel-public-demo.gif)](docs/media/rf-sentinel-public-demo.gif) | [![RF Sentinel public demo table filling with synthetic detections](docs/media/rf-sentinel-public-demo-table.gif)](docs/media/rf-sentinel-public-demo-table.gif) | [![RF Sentinel public demo WiFi topology](docs/media/rf-sentinel-public-demo-wifi-topology.png)](docs/media/rf-sentinel-public-demo-wifi-topology.png) |

| Pattern-of-life analytics |
|---|
| [![RF Sentinel pattern-of-life analytics modal](docs/media/rf-sentinel-public-demo-analytics.png)](docs/media/rf-sentinel-public-demo-analytics.png) |

| BT/BLE scan dashboard (synthetic replay) | Protocol group settings |
|---|---|
| [![RF Sentinel BT/BLE scan dashboard on the public demo (synthetic replay)](docs/media/rf-sentinel-bt-ble-scan.jpg)](docs/media/rf-sentinel-bt-ble-scan.jpg) | [![RF Sentinel protocol group settings](docs/media/rf-sentinel-protocol-settings.jpg)](docs/media/rf-sentinel-protocol-settings.jpg) |

| Bluetooth Classic scan configuration |
|---|
| [![RF Sentinel Bluetooth Classic scan configuration](docs/media/rf-sentinel-btc-config.jpg)](docs/media/rf-sentinel-btc-config.jpg) |

## Try it yourself

No radios required. A deterministic synthetic replay drives the real dashboard:

```bash
docker compose -f docker-compose.demo.yml up --build
```

Open `http://127.0.0.1:8080`. Use `RF_SENTINEL_DEMO_PORT=8081` if port 8080 is busy. You will see the detection table fill across protocol families, along with RF health metrics, WiFi AP/station topology, and 2.4 GHz activity. **Analytics** opens pattern-of-life review. **Investigate** sets a baseline and reports what changed. See [`docs/demo.md`](docs/demo.md) for the full workflow.

## Editions and SDK

This repository is the **public demonstration**: run the real dashboard on synthetic replay, read the source, and evaluate the approach. Live collection, the SDK, and production use come with a commercial license.

| Capability | Public demonstration (this repo) | Licensed station | RF Sentinel Command |
|---|---|---|---|
| Hardware-free demo | Included | Included | Included |
| Live collection rights | Not granted by the public license | Licensed | Licensed |
| Analyst and agent missions | Synthetic demo | Licensed local use | Licensed local use |
| Distributed monitoring | Scripted fleet simulation | Not included | Commercial development; scoped evaluation |
| SDK (C, C++, Python, Rust) | Documentation only | Read-only API, by evaluation agreement | Read-only API including hub history and incidents, by evaluation agreement |
| License | Demonstration grant | Signed license file | Signed license file with station limits |
| Production use | Not granted | By written agreement | By written agreement and validated scope |

Editions and terms are agreed in writing; no prices are published. Licensed station and Command editions are proposed scopes, confirmed per evaluation. The same table, kept current, is on the [product page](https://rtgspectrum.com/rf-sentinel/#evaluation).

### RF Sentinel SDK

Put RF Sentinel observations, health, incidents and evidence-backed assessments into your own application through a versioned, read-only API:

- C, C++17, Python 3.10+ and Rust clients, one contract tested identically in every language
- Linux x86_64 and aarch64, tested on Ubuntu 24.04
- Signed, checksummed releases with an SBOM
- Provided under a written evaluation agreement; not a public download

**[RF Sentinel SDK →](https://rtgspectrum.com/rf-sentinel/sdk/)** · **[Request an SDK integration evaluation →](https://rtgspectrum.com/contact/?topic=RF%20Sentinel%20SDK%20evaluation&source=github-rf-sentinel)**

### RF Sentinel Command

Coordinated monitoring across authorized sensor stations: station registration, remote mission brokering and shared incident history. Command is in commercial development and is shown publicly as a simulated fleet demonstration. **[About Command →](https://rtgspectrum.com/rf-sentinel/#command)** · **[Discuss a Command evaluation →](https://rtgspectrum.com/contact/?topic=RF%20Sentinel%20Command%20evaluation&source=github-rf-sentinel)**

## Which RTG tool do I need?

RF Sentinel is part of the RTG Spectrum product family.

| Need | RTG product |
|---|---|
| Know which wireless devices are around and what changed | **RF Sentinel** (this repository) |
| Use RF Sentinel results inside your own software | [RF Sentinel SDK](https://rtgspectrum.com/rf-sentinel/sdk/) (commercial) |
| Measure LTE/5G cells, neighbors, and coverage | [Cellular Survey](https://rtgspectrum.com/cellular-survey/) |
| Survey WiFi environments, including HaLow | [AirScope](https://rtgspectrum.com/airscope/) |
| Inspect IQ recordings and spectrum | [SDR-Shark](https://rtgspectrum.com/sdr-shark/) |
| Correlate evidence across RTG applications | [Trace Analyzer](https://rtgspectrum.com/trace-analyzer/) |

## Working with RTG

RF Sentinel is commercial software from RTG.

### Start with an RF Environment Assessment Pilot

A fixed-scope engagement on your authorized environment or recorded data:

1. Connect one source.
2. Establish a baseline.
3. Monitor through planned or real changes.
4. Receive an evidence report and bundle that your team can verify line by line, with a readout and deployment recommendations.

Scope and pricing follow a short discovery call. **[What the pilot includes →](docs/pilot.md)** · Prefer to try it yourself first? Follow the **[evaluation guide](docs/evaluation.md)**.

[![Sample Analyst report: a receiver outage identified as a collection fault, not nine departed devices](docs/media/rf-sentinel-analyst-sample-report.png)](docs/pilot.md#sample-deliverables)

<sub>From a sample deliverable: when the WiFi receiver goes quiet, the report identifies a likely collection fault, with cited evidence, instead of claiming nine devices left.</sub>

### Other ways to work with us

- **Evaluation.** A guided demo on your use case, then an evaluation license to run on your own hardware or with replayed data.
- **Licensing.** A commercial license for deployment in your environment or product.
- **Integration.** Connect your SDRs, sensors, or existing event sources to the normalized pipeline, dashboards, and Analyst.
- **Custom protocols and features.** New receiver plugins, reports, and deployment packaging for your mission.
- **Roadmap partnership.** Help shape real execution of approved collection actions, and multi-site fleet monitoring. These are on the roadmap and not yet shipped.

**[Contact RTG to discuss your RF environment →](https://rtgspectrum.com/contact/?topic=Commercial%20evaluation&source=github-rf-sentinel)**

More from RTG Spectrum:

- [RF Sentinel module case study](https://rtgspectrum.com/rf-sentinel/)
- [RF Sentinel + Trace Analyzer case study](https://rtgspectrum.com/case-studies/rf-sentinel-trace-analyzer/)
- [RF signal classification software](https://rtgspectrum.com/services/rf-sensing/)

## Roadmap

| Stage | Status |
|---|---|
| Multi-protocol passive sensing, normalized events, entity tracking, dashboard, pattern-of-life | Shipped |
| Measured validation harness and published evidence | Shipped |
| Analyst: read-only, evidence-backed investigation with dashboard drill-down | Shipped |
| Persistent environment memory: versioned baselines, "what changed since the last assessment", operator notes, reproducible history | Shipped |
| Bounded investigation missions with an independent policy engine and operator approval | Shipped, with simulated execution ([missions](docs/missions.md)) |
| Real (non-simulated) execution of approved passive collection | Next, after review |
| Multi-site fleet: distributed collectors with per-site baselines | Planned |

Full plans: [`docs/product_strategy.md`](docs/product_strategy.md), [`docs/architecture.md`](docs/architecture.md), [`docs/milestones.md`](docs/milestones.md).

---

## Technical reference

Everything below is for engineers evaluating or deploying RF Sentinel.

### Product definition

> A multi-protocol RF intelligence platform that passively discovers and tracks nearby wireless devices across Bluetooth, WiFi, TPMS, Zigbee/802.15.4, drone/UAS, and SDR-observed signals, with optional authorized test/effects modules for defense and lab environments.

The core product stays passive: RF discovery, protocol intelligence, entity resolution, pattern-of-life analytics, dashboards, alerts, and reports. Active replay, simulation, and effects work belongs in a separate authorized lab module with explicit controls.

The live dashboard and capture front end gets IQ streams from a built-in SoapySDR service by default ([`docs/sdr.md`](docs/sdr.md)), so any SoapySDR-supported receiver works without a separate gateway. It hosts protocol plugins for each RF family. The engineering focus is the platform layer: radio orchestration, event schemas, plugin boundaries, streaming capture, and operator-facing observability.

### Current capabilities

- BLE advertising-channel scanning on channels 37, 38, and 39.
- BT Classic single-channel scanning across channels 0 through 78.
- Classic LAP extraction from the access code.
- UAP candidate brute forcing from the packet header using the HEC/whitening procedure from the included `research/btsniffer` code.
- Per-LAP candidate pruning across repeated packets using the 625 us slot clock relationship.
- LAP identity tracking that displays `UAP XXX` until the UAP candidate set resolves.
- Optional browser-controlled channel hopping with a configurable dwell time.
- 60 MHz BT Classic bank capture on bladeRF that splits the stream into Classic channel lanes and decodes them together.
- Separate BTC and BTLE SDR selection, so BTC can use `bladerf:0` while BTLE uses `hackrf:0`.
- A 79-channel Classic activity chart with one vertical bar per channel.
- Zigbee / IEEE 802.15.4 receiver plugin under `rf_platform/plugins/zigbee-802154`.
- Sub-GHz / TPMS receiver plugin under `rf_platform/plugins/subghz-stack`.
- Multi-protocol scanner CLI that runs BTC on one SDR while time-slicing BLE, Zigbee, and TPMS on another SDR.

### Public demo mode

The hardware-free demo replays deterministic synthetic detection events into the normal dashboard. It covers Bluetooth Classic (`BTC`), BLE, Zigbee / 802.15.4, WiFi APs and stations, TPMS, walkie-style sub-GHz activity, FM broadcast, VLF/LF/MF, passive cellular awareness, and pattern-of-life analytics, without SDR hardware or committed RF captures. Demo data is generated under `.demo/events/` and excluded from version control. It shows:

- one-command Docker packaging for a live RF dashboard;
- a normalized event pipeline that ingests multiple wireless protocol families;
- entity tracking, detection counts, RF health metrics, WiFi AP/station topology, pattern-of-life cadence, and 2.4 GHz protocol activity visualization;
- a modal analytics view for weekend recurrence, normal baselines, and anomaly triage.

### Measured validation

`./scripts/validate_demo.sh` runs a hardware-free, three-run validation through the real demo backend and status API. It checks:

- event accounting and API visibility latency;
- replay pause/resume recovery, and backend SIGKILL/restart with state rebuild;
- topology, and repeatable pattern-of-life conclusions.

It writes JSON evidence, an HTML/PNG result card, and a checksummed evidence bundle under `.demo/validation/`. See [`docs/validation.md`](docs/validation.md) for prerequisites, configuration, and the distinction between synthetic platform validation and live RF performance. Regenerate the operator walkthrough with `python3 scripts/record_walkthrough.py --build`.

### Analyst (read-only investigation)

`python3 scripts/analyst_demo.py --build` replays a scripted scenario through the Docker backend, captures before/after snapshots over HTTP, and produces an evidence-backed report. The report covers what changed, the observed and computed facts behind each finding, competing explanations, and proposed next steps. Every cited value is re-checked against the evidence by code, and nothing is executed.

`python3 scripts/evaluate_analyst.py` scores the Analyst on held-out scenarios: a new device, an access-point outage, a receiver outage, and a quiet control. An optional Pydantic AI provider (`pip install -e '.[analyst-llm]'`) can plan and write the investigation through the same read-only tools and checks. In the dashboard, **Investigate** sets a baseline and reports what changed since. See [`docs/analyst.md`](docs/analyst.md); regenerate its walkthrough with `python3 scripts/record_walkthrough.py --analyst --build`.

### Project layout

- `ui/backend/app.py`: Flask API, gateway stream control, BLE detector, BT Classic LAP/UAP tracker.
- `ui/frontend/index.html`: browser UI for SDR controls, RF health, discoveries, and UAP candidates.
- `rf_platform/`: shared normalized event and entity primitives for the broader platform.
- `rf_platform/analyst/`: read-only evidence-backed investigation (tools, policy gateway, grounding, reports).
- `rf_platform/plugins/bluetooth-classic/`: Bluetooth Classic sniffer plugin.
- `rf_platform/plugins/bluetooth-lowenergy/`: BLE advertising receiver plugin.
- `rf_platform/plugins/zigbee-802154/`: Zigbee / IEEE 802.15.4 receiver plugin.
- `rf_platform/plugins/subghz-stack/`: Sub-GHz / TPMS receiver plugin.
- `docs/`: product strategy, architecture, validation, Analyst, and milestone roadmap.
- `research/`: the referenced paper and corresponding `btsniffer` code.

### Platform build order

1. Normalize all observations into `rf_platform.RFEvent`.
2. Add a SQLite event store and replay/export mode.
3. Feed BLE and Bluetooth Classic detections into the event store.
4. Feed Zigbee / 802.15.4 plugin frames into the event store.
5. Add WiFi monitor-mode ingestion.
6. Add TPMS ingestion.
7. Build entity resolution and pattern-of-life dashboard views.

### Requirements

- Python 3.10+.
- For the shared passive detection view (BT/BLE cards): a running `rfiq_daemon` instance and the shared `bt-detector` sidecar. See `rf-iq-gateway` and the "Known gap" section of `docker/README.md`.
- For live receivers: SoapySDR with its Python bindings (`python3-soapysdr`) and the module for your radio (for example `soapysdr-module-bladerf` or `soapysdr-module-hackrf`). The dashboard starts its built-in SoapySDR service automatically (`SDR_BACKEND=soapy`, the default). Set `SDR_BACKEND=gateway` with `SDR_GATEWAY_BASE_URL` to use an external `sdr-gateway`, or `SDR_BACKEND=rfiq` for `rfiq_daemon` station deployments.

### Setup

```bash
cd rf-sentinel
./install.sh
```

`install.sh` creates or updates the Python venv and rebuilds the native Bluetooth Classic sniffer plugin for the current machine architecture. This matters when deploying between `x86_64` and `aarch64`, because copied binaries are not portable.

At runtime, `ui/backend/app.py` also checks the Bluetooth Classic sniffer binary before launch. If it is missing, stale, points at an old CMake source directory, or has the wrong architecture, it rebuilds automatically unless `BTC_SNIFFER_AUTO_BUILD=0` is set.

If the IQ service (built-in or external `sdr-gateway`) requires a token:

```bash
export SDR_GATEWAY_API_TOKEN="<your-token>"
```

Optional base URL override:

```bash
export SDR_GATEWAY_BASE_URL="http://127.0.0.1:8080"
```

### Run

```bash
cd rf-sentinel
source .venv/bin/activate
python3 ui/backend/app.py
```

Open `http://127.0.0.1:5050`.

The UI defaults to BTC enabled. For combined scanning, enable both `BTC` and `BTLE`. BTC defaults to a bladeRF device at `60` MHz and BTLE defaults to a HackRF device. The single gain slider drives both LNA and VGA gain values. Set the dwell seconds and press Start/Stop to rotate BTC banks while BTLE cycles advertising channels 37/38/39.

Run the multi-protocol CLI scanner:

```bash
rf_sentinel_scan
```

Default scanner layout:

- `bladerf:0` runs Bluetooth Classic continuously at `2442 MHz` / `60 MHz`.
- `hackrf:0` time-slices BLE, Zigbee/802.15.4, and TPMS.
- BLE uses the gateway-managed HackRF IQ sweep.
- Zigbee defaults to the known-good XBee channel 25 settings.
- TPMS auto-hops known `315 MHz` and `433.92 MHz` bands.

Example with explicit radios and shorter slices:

```bash
rf_sentinel_scan \
  --btc-device-id bladerf:0 \
  --hop-device-id hackrf:0 \
  --ble-slice-s 15 \
  --zigbee-slice-s 15 \
  --tpms-slice-s 15
```

### Docker deployment

A container build exists at `docker/`, with its own README and soapy-build assets. **See `docker/README.md`** for the production configuration that shares `rfiq_daemon`, rather than the older direct-`sdr-gateway` design. That image runs with `SDR_BACKEND=rfiq`. Using the SoapySDR default in it would also need SoapySDR's Python bindings, which the image does not yet include.

### Notes

- The BT Classic implementation is based on `research/btsniffer/full-band/sources/frame-processing/btdecoder.cpp`.
- The paper's strongest setup captures many channels concurrently. This app uses one IQ stream at a time, so Classic resolution depends heavily on catching repeated packets for the same LAP on the tuned channel.
- A resolved UAP still gives `NAP:UAP:LAP` only as `??:UAP:LAP`. Discovering the NAP requires protocol evidence beyond this header brute-force step.

## License

RF Sentinel is proprietary software of RTG LLC; see [`LICENSE`](LICENSE). You may run it in its simulated demonstration mode and read the source to evaluate it for your own internal purposes. Live collection, production or commercial use, and redistribution need a written license from RTG LLC.

Some plugins are distributed under separate open-source licenses. In particular, `rf_platform/plugins/bluetooth-classic` is a GPLv3 submodule based on [`bsnet/btsniffer`](https://github.com/bsnet/btsniffer). See [`THIRD_PARTY_NOTICES.md`](THIRD_PARTY_NOTICES.md).

For licensing, evaluation, and integration, [contact RTG](https://rtgspectrum.com/contact/?topic=Commercial%20evaluation&source=github-rf-sentinel).
