# Chinese horizontal text acceptance

The [4 November 2026 CLReq draft](https://www.w3.org/TR/2026/DNOTE-clreq-20261104/) describes Chinese layout requirements. This study uses its horizontal mixed-text and punctuation guidance for a small `zh-Hans` browser fixture. Product decisions such as the preferred gap, button hierarchy and allowed label wrap belong in the project design contract.

| Reference | Acceptance for this fixture |
| --- | --- |
| [§6.3.3 Mixed text composition](https://www.w3.org/TR/2026/DNOTE-clreq-20261104/#mixed_text_composition_in_horizontal_writing_mode) describes spacing up to one quarter of a Han character at adjacent script boundaries, with exceptions at line edges and around Chinese punctuation. It also describes a regular space as an alternative whose width depends on the font. | Record the rendered effect of automatic spacing and literal spaces separately. Verify the bracketed example and at least one line-edge case. Select the spacing style according to the project's documented convention. |
| [§6.1 Line breaking and §6.3.2 Punctuation adjustment](https://www.w3.org/TR/2026/DNOTE-clreq-20261104/) cover punctuation placement and width adjustments. | For the example with full-width parentheses, allow a wrap before the opening mark and after the closing mark. Keep each parenthesis on the same line as the adjacent enclosed text, and check the component for overflow. Keep other punctuation policies scoped to the locale and design. |
| [§6.4 Baselines and line height](https://www.w3.org/TR/2026/DNOTE-clreq-20261104/) is a reference for the typography contract. | Use the same copy and platform when comparing fonts. Record heading line count and button bounds. Allow the fixture's label to wrap at increased text size as long as it remains visible and inside the button. |

## Measured in Chrome 158.0.8127.108 on macOS

- At 32 px, applying `text-autospace: normal` added 8.00 px to the total width of both `支持7天行程` and `支持TripMind导入` relative to `no-autospace`. Two literal spaces added 17.78 px. Keeping those spaces and enabling `normal` produced the same width as the literal spaces alone for this copy. The bracketed string `支持（TripMind）导入` stayed at 315.28 px with either automatic setting. The exact CSS value matters. This Chrome build accepted `normal` and `no-autospace` but rejected `ideograph-alpha ideograph-numeric`.
- At each integer container width from 160 through 360 CSS px, the opening and closing parentheses stayed with the adjacent enclosed text. Both permitted break positions were observed. The bracketed run still overflowed its container at widths of 160–173 px. At 174–360 px, no horizontal overflow was detected in that sample. Check the component box separately from punctuation placement. In the separate `试用TripMind` case, the Latin word occupied its own line without a leading inset or horizontal overflow.
- At 390 px and 200% root text size, the fallback button grew from 297×61 px to 342×106 px and wrapped to two lines. All four viewport and text-size settings had zero horizontal overflow. This fixture allows that wrap. A production control with a one-line requirement or adjacent controls needs a separate acceptance decision.

These measurements cover one browser, the fonts available on that machine and one simplified Chinese locale. They do not cover browser zoom, screen readers, native text engines, other Chinese locales or general punctuation conformance.

## Reproduce

With Node.js and Playwright available to the repository, run the command below. Use `CHROME_CHANNEL=chrome` to select an installed Chrome. The fixture writes PNGs and a JSON report into the output directory.

```sh
CHROME_CHANNEL=chrome node examples/mixed-script/clreq.mjs "$(mktemp -d)"
```
