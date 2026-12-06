# Validation Matrix

Use this matrix for each round-trip case. One row represents one target and one meaningful state set.

| Target | Source scale | Fresh rebuild | Overlay | Diff | Interaction | Verdict |
| --- | --- | --- | --- | --- | --- | --- |
| Figma | recorded | required | required | required | required where applicable | pass / revise / rework |
| SwiftUI / UIKit | recorded | simulator capture | required | required | required | pass / revise / rework |
| Web / React | recorded | browser capture | required | required | required | pass / revise / rework |

## Minimum record

- Source ownership and whether redistribution is allowed
- Logical frame size and original pixel dimensions
- Target platform, OS or browser, and viewport
- Build or launch command
- Screenshot paths sharing one run identifier
- Blocking differences and accepted approximations
- Final verdict with the next correction if the result is not `pass`

## Do not pass

Mark the row `revise` when the newest code has not produced a fresh rebuild, overlay, and diff. Mark it `rework` when the interface is still a screenshot lock, uses substituted platform icons while claiming native parity, or mixes evidence from different viewport scales.

## Web viewport and state matrix

Use one row per viewport and state combination in scope. Choose widths that exercise a meaningful layout change. Keep the approved reference or baseline revision fixed through the correction loop.

| Viewport CSS px / DPR | State and input | Ready when / screenshot bounds | Observable requirement | Evidence and result |
| --- | --- | --- | --- | --- |
| Wide / 1 | Default, fresh page | Target fonts and images settled, top of page | Content hierarchy, alignment, image frame and crop | Source, rebuild, overlay, diff and measured bounds |
| Narrow / 1 | Default, fresh page | Same settings, fixed scroll offset if the subject is below the fold | Order, wrapping, crop focal point and no horizontal overflow | Same evidence at narrow width |
| Both widths, separate rows | Keyboard activation of the prototype control | Same scroll anchor and input, expected destination ready | Focus, exposed selection and actual destination agree | Matched screenshots plus keyboard and destination log |

Record the browser and version, mode, locale, motion, data, font availability, and any substitutions that affect the pair. Record a stable scroll offset or anchor and the exact crop for each shot. When a row cannot be reproduced under matching conditions, mark its comparison unverified and record the missing prerequisite.

Pair each requirement with a measured value or an explicit pass condition before reviewing the diff. Record the affected region, expected and observed values, and classification. Use overlays and diffs to locate drift. Check the outcome of interactive controls separately, even if their selected or focus styles match.

See the [TripMind example](../examples/tripmind/README.md) for an initial correction loop and a repeatable comparison.

## Mixed-script typography

Apply this check when real UI copy mixes Chinese with Latin letters or numerals. Record the locale, spacing convention, font stack and any protected names or phrases in the design contract. Capture the same copy at the selected wide and narrow widths with the intended fonts and with a representative fallback. Note any changes in glyph scale, line breaks, punctuation alignment, text overflow and control labels. Include increased text size when the layout supports it. Judge line breaks against the agreed copy and layout requirements, and record any impact on task completion in the UX review.

Include one real string with mixed text and punctuation. Adjust the container to exercise an actual line break around it, and check the component for overflow even when punctuation stays with its adjacent text. If relying on automatic spacing, check the exact CSS value and compare the rendered result with the documented spacing convention in the target browser. Review a control's text wrap and height even when its horizontal overflow is zero.

See the [mixed-script fixture](../examples/mixed-script/README.md) and [CLReq boundary study](../examples/mixed-script/clreq.md) for browser examples.
