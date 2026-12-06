# TripMind Web round-trip QA

## Reference and scope

The [ALTN VISION TripMind case page](https://altn.vision/projects/tripmind) is the implementation baseline observed on 2026-12-06. No approved design revision was available for this slice. The captures use the local site snapshot at commit `3b60dcdc221c604ef7cacdba38f57a850eda1ae9`. Its case HTML and case-specific CSS match the online responses byte for byte. The capture runner checks the HTML fingerprint. Keep the snapshot, rather than using the latest live page, when repeating the experiment.

The checkpoints are the hero and the prototype entry reached by its primary action. Intermediate sections, the Pixel control, and the planning flow inside the iframe are outside the measured scope. The loop runs on the original case markup with controlled stylesheet and event-handler changes in a temporary local preview. It tests detection and correction of known implementation drift. Screenshots and original assets stay local.

## Design contract and implementation notes

The intent statements below are interpretations of the visible composition and working baseline.

| Intent | Observable requirement | Implementation and evidence |
| --- | --- | --- |
| Lead with the case thesis and offer a direct way to try it | A single hero title leads the copy. The primary action sits below the description and activates `#prototype` via Enter | Retain the heading, copy order and native anchor. Inspect both hero captures and check the actual hash |
| Give the story and visual evidence their own space | At 1440×900, copy and visual are side by side with a 64 CSS px grid gap. At 390×844, copy precedes visual in one column with a 36 px gap | Retain the responsive grid. Use 1 CSS px tolerance for recorded anchor bounds and gap. Horizontal overflow must be zero |
| Keep the photographic framing stable behind the product figure | Preserve the 1024×768 photo, cover scaling, centred focal point and overlay figure bounds. Photo frame is approximately 496.8×520 CSS px at 1440 and 318.5×280 CSS px at 390 | Use the real image and monitor frame and figure bounds. Compare the narrow photo at scrollY 480 as well as the top viewport |
| Make the selected device truthful | Web is initially selected and loads `web.html`. Tab from Web to iPhone and press Enter. Only iPhone becomes pressed, focus stays on its button, and the frame loads `ios.html` | Use the native buttons, preserve `aria-pressed`, and update the mounted iframe to the chosen destination. Read selection, focus, assigned URL and loaded document |

## Capture settings

Chrome 158.0.8127.108, DPR 1, locale en-US, fresh storage, light browser preference, site default theme and reduced motion. The widths emulate Web viewports. The 390 px case is not a native mobile browser simulation. The runner blocks external requests. Google webfonts therefore use the same fallback on both sides, and external map content is excluded. All images used for hero comparison decode before capture.

The hero is captured at scrollY 0. The narrow photo uses scrollY 480. For the entry and selected states the controller starts at viewport y=104, and the screenshot is cropped to its complete bounds. The iframe is omitted from that crop, so its actual loaded filename is checked in the log. Controller captures are 1416×53 and 378×53 px. Each contact sheet shows reference, preview, 50% overlay and raw RGB diff from left to right.

## Reproduce

Supply a read-only checkout or exported ALTN snapshot at the commit above. Install Node.js, Playwright with Chromium, Python 3 and Pillow in your local tool environment. Make the Playwright package resolvable by Node from this repository. Set `CHROME_CHANNEL=chrome` to use installed Chrome. The fixture starts and closes its own loopback server.

Run from the Design Roundtrip QA repository root with the ALTN snapshot path set locally.

```sh
evidence=$(mktemp -d)
node examples/tripmind/run.mjs "$ALTN_SNAPSHOT" "$evidence/before" first
python3 examples/tripmind/compare.py "$evidence/before" before
node examples/tripmind/run.mjs "$ALTN_SNAPSHOT" "$evidence/after" rerun
python3 examples/tripmind/compare.py "$evidence/after" after
```

Each run writes screenshots and `results.json`. The comparison writes the overlays, raw diffs, contact sheets and `comparison.json`. It checks the expected fixture verdicts, including deliberate failures in the first run.

## Results

| Check | First preview | Corrected preview |
| --- | --- | --- |
| 1440 hero, photo framing and default entry | Match. The desktop hero, default entry and selected controller each have zero changed pixels | Match |
| 390 hero and photo | Gap 12 px versus 36 px. Visual starts at y=612.1 instead of 636.1. Photo stays `cover` but switches from `50% 50%` to `0% 50%`. The hero diff has 73,486 changed pixels | Gap, anchors and crop match |
| Keyboard activation of the hero link | Both widths reach `#prototype` and start on Web | Match |
| Keyboard change to iPhone | Both widths retain focus and show iPhone pressed, yet the iframe still loads `web.html`. The desktop controller crop has zero changed pixels for this state | Both widths retain focus and load `ios.html` |
| Scoped verdict | `revise` at both widths | `pass` at both widths. All seven captured state and viewport pairs have zero changed pixels in this environment |

The narrow controller crop also shows pixel differences in the first preview. The outcome check identifies the wrong loaded frame independently of those pixels. The desktop controller proves why a visual match needs a separate outcome check. The narrow comparison shows why the contract records both the image frame and its focal point, and why inspection needs a second scroll position when the visual extends below the fold.

[Hallmark’s capture script](https://github.com/Nutlope/hallmark/blob/main/skills/hallmark/scripts/capture.mjs) informed the fixed 1440×900 and 390×844 captures. The case adds explicit interaction and readiness conditions so corresponding screenshots carry the same state. [Stitch’s DESIGN.md workflow](https://github.com/google-labs-code/stitch-skills/blob/main/plugins/stitch-utilities/skills/design-md/SKILL.md) informed the intent and role descriptions paired with measurable layout, image and component requirements. The table lives in the existing design contract workflow and needs no Stitch connection.
