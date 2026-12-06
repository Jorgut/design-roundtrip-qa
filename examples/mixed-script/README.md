# Mixed Chinese and Latin text

Open [index.html](index.html) locally. The fixture renders the same Chinese headline and button label twice. One uses the default font stack. The other names an intentionally unavailable font followed by a representative fallback. It makes no network requests and uses original example copy.

Set the browser viewport to 1440 and 390 CSS px. At each width, compare the intended and fallback stacks. To repeat the increased-text case, use the browser console to set `document.documentElement.style.fontSize = "200%"`. Inspect the mixed headline, the protected product name, final punctuation and control label. The larger root size is a fixture check and does not stand in for browser zoom or native accessibility testing.

| Viewport and text size | Heading height, default / fallback | Button width, default / fallback |
| --- | --- | --- |
| 1440 px, 100% | 43 / 43 px | 160 / 184 px |
| 1440 px, 200% | 173 / 173 px | 297 / 344 px |
| 390 px, 100% | 86 / 86 px | 160 / 184 px |
| 390 px, 200% | 432 / 432 px | 297 / 342 px |

Measured in Chrome 158 on macOS. The page and both buttons showed zero horizontal overflow in all four settings. At 390 px and 200% text size, the fallback button reached the available 342 px and its label wrapped. The protected title word stayed together. Exact values depend on the fonts available on the host. Use the agreed design requirements for your own acceptance decision.

For the spacing convention, record the project's rule. Use [W3C Chinese Layout Requirements](https://www.w3.org/TR/clreq/) as a reference for mixed-script spacing and punctuation.

The [CLReq boundary study](clreq.md) checks mixed-script spacing and punctuation at actual line breaks. It records the browser behavior alongside the project acceptance rules.
