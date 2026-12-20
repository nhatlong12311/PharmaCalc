"""Stage the web shell and IBCC reader without the private drug database."""
from hashlib import sha256
import json
import os
import re
from pathlib import Path
import sys

sys.path.insert(0, str(Path("_portfolio/portfolio-demos").resolve()))
import pharmacalc


PUBLIC_FILES = {"index.html", "sw.js", "manifest.webmanifest", "NOTICE.txt",
                "icon-180.png", "icon-192.png", "icon-512.png"}


def inline_ibcc(shell, source):
    # The portfolio serves seven files. Embed the same IBCC data as the
    # offline reader, starting from the empty database shell, not PharmaDesk.html.
    database = (f'<script id="pharma-database" type="application/octet-stream" '
                f'data-format="gcm" data-sha256="{pharmacalc.LEGACY_PACK}"></script>').encode()
    if shell.count(database) != 1 or shell.count(b'<script id="pharma-database"') != 1:
        raise ValueError("Expected an empty drug database in the public shell")
    path = source / "ibcc.bin"
    if path.is_symlink() or not path.is_file():
        raise ValueError("Missing distribution file: ibcc.bin")
    data = path.read_bytes()
    if not data or not data.isascii() or b"<" in data:
        raise ValueError("Unsafe IBCC data for inline HTML")
    tag = (f'<script id="ibcc-pack" type="application/octet-stream" data-mode="hosted" '
           f'data-size="{len(data)}" data-sha256="{sha256(data).hexdigest()}">').encode()
    if shell.count(tag + b"</script>") != 1:
        raise ValueError("IBCC data does not match the public shell")
    return shell.replace(tag, tag.replace(b'"hosted"', b'"inline"') + data, 1)


def stage(preview, release):
    source = Path("dist")
    public = release / "dist"
    public.mkdir(parents=True)
    revision = os.environ["GITHUB_SHA"]
    if not re.fullmatch("[0-9a-f]{40}", revision):
        raise ValueError("Expected the full commit ID of main")
    if set(pharmacalc.FILES) != PUBLIC_FILES:
        raise ValueError("Unexpected files in the portfolio release")
    hashes = {}
    for name in pharmacalc.FILES:
        path = source / name
        if path.is_symlink() or not path.is_file():
            raise ValueError(f"Missing distribution file: {name}")
        data = path.read_bytes()
        if name == "index.html":
            data = inline_ibcc(data, source)
            # Make even an offline copy traceable to the exact commit that passed CI.
            meta = f'<meta name="pharmacalc-revision" content="{revision}">'.encode()
            data = data.replace(b'<meta charset="utf-8">', b'<meta charset="utf-8">' + meta, 1)
            if meta not in data:
                raise ValueError("Missing PharmaCalc document header")
        hashes[name] = sha256(data).hexdigest()
        (public / name).write_bytes(data)
    # Use the same adapter as Vercel, but validate our new build instead of
    # the historical snapshot pinned in the portfolio.
    pharmacalc.build(preview, public, release={"files": hashes, "revision": revision})
    (release / "hashes.json").write_text(json.dumps(hashes, indent=2) + "\n")


if __name__ == "__main__":
    stage(*(Path(arg) for arg in sys.argv[1:]))
