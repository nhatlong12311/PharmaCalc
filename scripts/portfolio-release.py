"""Stage only the public web shell, never its embedded books or private packs."""
from hashlib import sha256
import json
import os
import re
from pathlib import Path
import sys

sys.path.insert(0, str(Path("_portfolio/portfolio-demos").resolve()))
import pharmacalc


def stage(preview, release):
    source = Path("dist")
    public = release / "dist"
    public.mkdir(parents=True)
    revision = os.environ["GITHUB_SHA"]
    if not re.fullmatch("[0-9a-f]{40}", revision):
        raise ValueError("Expected the full commit ID of main")
    hashes = {}
    for name in pharmacalc.FILES:
        path = source / name
        if path.is_symlink() or not path.is_file():
            raise ValueError(f"Missing distribution file: {name}")
        data = path.read_bytes()
        if name == "index.html":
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
