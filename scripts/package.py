"""Package built game variants and verify every archived byte before replacing a ZIP."""
from pathlib import Path
from tempfile import TemporaryDirectory
import hashlib
import json
import os
import zipfile

root = Path(__file__).resolve().parents[1]
variants = {
    "submission": "dist",
    "poki": "dist-poki",
    "crazygames": "dist-crazygames",
}
forbidden_by_variant = {
    "poki": ("crazygames", "googletagmanager", "G-ZYFY71C33V"),
    "crazygames": ("pokisdk", "poki-sdk", "poki.com", "poki.io", "googletagmanager", "G-ZYFY71C33V"),
}
for label, folder in variants.items():
    source = root / folder
    if not (source / "index.html").is_file():
        raise SystemExit(f"Build {folder} first")
    files = sorted(p for p in source.rglob("*") if p.is_file() and p.name != ".DS_Store")
    forbidden = forbidden_by_variant.get(label, ())
    if forbidden:
        for path in files:
            if path.suffix.lower() in {".html", ".js", ".css"}:
                text = path.read_text(encoding="utf-8", errors="ignore").lower()
                for token in forbidden:
                    if token.lower() in text:
                        raise SystemExit(f"Forbidden token '{token}' leaked into {folder}/{path.relative_to(source)}")
    output = root / f"bish-bash-boom-{label}.zip"
    with TemporaryDirectory(prefix="bbb-package-") as tmp:
        archive = Path(tmp) / output.name
        with zipfile.ZipFile(archive, "w", compression=zipfile.ZIP_DEFLATED, compresslevel=9) as zipped:
            for path in files:
                info = zipfile.ZipInfo(path.relative_to(source).as_posix())
                info.compress_type = zipfile.ZIP_DEFLATED
                info.external_attr = 0o100644 << 16
                zipped.writestr(info, path.read_bytes())
        with zipfile.ZipFile(archive) as zipped:
            assert zipped.testzip() is None
            assert set(zipped.namelist()) == {p.relative_to(source).as_posix() for p in files}
            for name in zipped.namelist():
                assert zipped.read(name) == (source / name).read_bytes(), name
        # Destination and temporary archive can be on different filesystems.
        staged = output.with_suffix(".zip.tmp")
        staged.write_bytes(archive.read_bytes())
        os.replace(staged, output)
    print(json.dumps({"artifact": output.name, "build": folder, "files": len(files),
                      "bytes": output.stat().st_size,
                      "sha256": hashlib.sha256(output.read_bytes()).hexdigest()}))
