# TripMind joint acceptance walkthrough

Use [Design Roundtrip QA](../../README.md) to answer whether the implementation preserves the agreed visual and interaction requirements. Use [UX Audit](https://github.com/Jorgut/ux-audit-skill) to answer whether visitors can complete the task and recover from mistakes.

## Set up a shared walkthrough

1. Pin the reference and candidate revisions. This example uses the published [TripMind case page](https://altn.vision/projects/tripmind) as the implementation baseline, mirrored at ALTN VISION commit `3b60dcdc221c604ef7cacdba38f57a850eda1ae9`. The temporary round-trip fixture supplies a candidate with controlled drift and a corrected candidate.
2. Share the browser, locale, viewport, input method and starting state. Walk the hero-to-prototype path at 1440×900 and 390×844 CSS px in Chrome. Keep the capture settings from the [round-trip example](README.md) when repeating its screenshot comparisons.
3. Record the action, resulting state and evidence together. At the common checkpoint, activate **See the interaction**, then tab from **Web** to **iPhone 16 Pro** and press Enter. Save the controller crop with the focus and selection log and the actual iframe destination. Reuse that record for both reviews when the candidate revision and environment match.
4. Extend the UX walk into the prototype. Start on Web, open **Change D3–D4**, choose **See the diff**, then **Confirm & replan** and **Use this plan**. Try to return to the original plan. On the iPhone surface, repeat **Change D3–D4 → Apply proposal → Undo plan change**. Record the available recovery affordance and the resulting plan state.

## Record two verdicts

These observations come from two previously executed runs on the same reference revision. They used different candidates and cover different checkpoints.

| Review | Observed evidence | Decision and retest |
| --- | --- | --- |
| Round-trip fidelity at the device selector | In the intentionally altered preview, the iPhone button showed the expected focus and selection while its frame still loaded `web.html`. The desktop controller crop had zero changed pixels. | `revise` for the altered candidate. After correcting the temporary preview, both widths loaded `ios.html` and passed the scoped fidelity checks. Repeat the keyboard activation and confirm the loaded document. |
| UX recovery after applying a change | The separate UX walkthrough followed the baseline desktop Web path and found no visible Undo at the point of return to the plan. The narrow iPhone walkthrough exposed Undo and restored its initial action state. | `Medium` on the tested desktop Web path. A visitor completing the change lacked a visible way to reverse it at that point. After a product fix, follow the same path and verify the original plan is restored. |

A fidelity pass covers the measured candidate and state. Keep the UX finding open until its own retest verifies recovery. The UX observation is scoped to the recorded path and snapshot. The fixture correction was limited to the temporary preview.

## Evidence to keep

For each checkpoint retain the baseline and candidate IDs, browser and viewport, trigger and starting state, screenshot or recording, visible result and actual destination or outcome. The fidelity report adds the expected value, observed drift and verdict. The UX report adds user impact, severity and the recovery retest. Keep raw case screenshots with the local evidence unless distribution is authorized.
