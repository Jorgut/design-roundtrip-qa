"""Write matched contact sheets, 50% overlays, raw RGB diffs, and verdicts."""
import argparse
import json
from pathlib import Path

from PIL import Image, ImageChops


def compare(folder, candidate):
    rows = json.loads((folder / "results.json").read_text())
    output = []
    for width in (1440, 390):
        ref, rebuild = (
            next(row for row in rows if row["width"] == width and row["variant"] == variant)
            for variant in ("reference", candidate)
        )
        geo = rebuild["geometry"]
        reference = ref["geometry"]
        if width == 1440:
            assert reference["copy"][0] + reference["copy"][2] < reference["visual"][0]
        else:
            assert reference["copy"][1] + reference["copy"][3] < reference["visual"][1]
        assert reference["gap"] == (64 if width == 1440 else 36)
        assert reference["position"] == "50% 50%"
        landing = {
            "selected": ["iPhone 16 Pro"],
            "entry": "tripmind-demo/ios.html?v=20261129-native",
            "loaded": "ios.html",
            "active": "iPhone 16 Pro",
        }
        assert ref["selected"] == landing
        checks = {
            "layout": all(
                abs(a - b) <= 1
                for key in ("title", "copy", "cta", "visual", "photo", "figure")
                for a, b in zip(reference[key], geo[key], strict=True)
            ) and abs(geo["gap"] - reference["gap"]) <= 1 and geo["overflow"] == 0,
            "crop": all(geo[key] == reference[key] for key in ("fit", "position", "photoNatural")),
            "entry": rebuild["anchor"] == ref["anchor"] == "#prototype"
            and rebuild["initial"] == ref["initial"]
            and rebuild["controllerY"] == ref["controllerY"] == 104,
            "switch": rebuild["selected"] == landing,
        }
        pixels = {}
        states = ["hero", "entry", "selected"]
        if width == 390:
            states.insert(1, "photo")
        for state in states:
            before, after = (
                Image.open(folder / f"{variant}-{width}-{state}.png").convert("RGB")
                for variant in ("reference", candidate)
            )
            assert before.size == after.size, (width, state, before.size, after.size)
            overlay = Image.blend(before, after, 0.5)
            diff = ImageChops.difference(before, after)
            red, green, blue = diff.split()
            changed = before.width * before.height - ImageChops.lighter(
                ImageChops.lighter(red, green), blue
            ).histogram()[0]
            pixels[state] = {"size": before.size, "changed": changed, "bounds": diff.getbbox()}
            stem = f"{width}-{state}"
            overlay.save(folder / f"overlay-{stem}.png")
            diff.save(folder / f"diff-{stem}.png")
            sheet = Image.new("RGB", (before.width * 4, before.height))
            for index, image in enumerate((before, after, overlay, diff)):
                sheet.paste(image, (index * before.width, 0))
            sheet.save(folder / f"comparison-{stem}.png")
        verdict = "pass" if all(checks.values()) else "revise"
        output.append({"width": width, "checks": checks, "pixels": pixels, "verdict": verdict})
    (folder / "comparison.json").write_text(json.dumps(output, indent=2) + "\n")
    return output


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("folder", type=Path)
    parser.add_argument("candidate", choices=("before", "after"))
    args = parser.parse_args()
    report = compare(args.folder, args.candidate)
    expected = {
        "before": [(True, True, True, False), (False, False, True, False)],
        "after": [(True, True, True, True)] * 2,
    }
    for row in report:
        print(row["width"], row["verdict"], row["checks"])
    assert [tuple(row["checks"].values()) for row in report] == expected[args.candidate]
