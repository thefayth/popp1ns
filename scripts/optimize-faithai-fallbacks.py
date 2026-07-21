"""Create deploy-safe WebP fallbacks from the preserved FaithAI PNG views."""

from __future__ import annotations

import argparse
from pathlib import Path

from PIL import Image


ASSETS = {
    "FAITHAI-galaxy-v2-01-far-field.png": "galaxy.webp",
    "FAITHAI-galaxy-v2-02-earth-terrain.png": "earth-terrain.webp",
    "FAITHAI-galaxy-v2-03-mission-rooms.png": "mission-rooms.webp",
}

# Remove the FaithAI participant shell while retaining the complete spatial scene.
# The full 1920x1080 originals remain preserved in the source tag.
SCENE_CROP = (355, 150, 1920, 1036)
TARGET_SIZE = (1600, 900)


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("source", type=Path, help="Directory containing the FaithAI PNG views")
    parser.add_argument("destination", type=Path, help="Directory for optimized WebP files")
    args = parser.parse_args()

    args.destination.mkdir(parents=True, exist_ok=True)
    for source_name, output_name in ASSETS.items():
        source_path = args.source / source_name
        output_path = args.destination / output_name
        with Image.open(source_path) as image:
            rgb = image.convert("RGB").crop(SCENE_CROP).resize(TARGET_SIZE, Image.Resampling.LANCZOS)
            rgb.save(output_path, "WEBP", quality=88, method=6)
            print(f"{source_name}: {rgb.width}x{rgb.height} -> {output_path.name}")


if __name__ == "__main__":
    main()
