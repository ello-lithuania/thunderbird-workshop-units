"""Packs src/ into dist/workshop-units-<version>.xpi."""
import json
import pathlib
import zipfile

root = pathlib.Path(__file__).resolve().parent.parent
source = root / "src"
version = json.loads((source / "manifest.json").read_text(encoding="utf-8"))["version"]
target = root / "dist" / f"workshop-units-{version}.xpi"
target.parent.mkdir(exist_ok=True)
with zipfile.ZipFile(target, "w", zipfile.ZIP_DEFLATED) as archive:
    for path in sorted(source.rglob("*")):
        if path.is_file():
            entry = zipfile.ZipInfo(path.relative_to(source).as_posix(), (2026, 1, 1, 0, 0, 0))
            entry.compress_type = zipfile.ZIP_DEFLATED
            archive.writestr(entry, path.read_bytes())
print(target.relative_to(root).as_posix())
