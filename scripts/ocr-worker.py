"""Private English to Vietnamese batch worker. No network access during translation."""
import hashlib
import json
import os
from pathlib import Path
import shutil
import sqlite3
import sys
import tarfile
import tempfile

# Third-party CTranslate2 conversion of VinAI Translate. Keep weights out of Git
# and the distributed app. See README for the model, license and attribution.
MODEL = 'vinai-translate-en2vi-ct2-int8'
REV = '523d4253d487a16959a0eeccc956abc5f6713259'
DIGEST = 'aa27e597dfcebbf58728eaff0188b36640cae6ffad365ab3ff04a6928461692e'
URL = f'https://huggingface.co/handez911/{MODEL}/resolve/{REV}/{MODEL}.tar.gz'
PRIVATE = Path(__file__).resolve().parents[1] / 'private-library'
MODEL_DIR = PRIVATE / MODEL


def install(archive=None):
    import urllib.request
    with tempfile.TemporaryDirectory(dir=PRIVATE) as tmp:
        path = Path(tmp) / 'model.tar.gz'
        if archive:
            path = Path(archive)
        else:
            with urllib.request.urlopen(URL, timeout=120) as response, path.open('wb') as out:
                shutil.copyfileobj(response, out)
        with path.open('rb') as stream:
            if hashlib.file_digest(stream, 'sha256').hexdigest() != DIGEST:
                sys.exit('Sai mã SHA-256 của mô hình. Không cài đặt.')
        files = {'config.json', 'model.bin', 'shared_vocabulary.json', 'sentencepiece.bpe.model'}
        with tarfile.open(path, 'r:gz') as package:
            for item in package:
                name = Path(item.name)
                if item.isfile() and name.parent == Path(MODEL) and name.name in files:
                    with (Path(tmp) / name.name).open('wb') as out:
                        shutil.copyfileobj(package.extractfile(item), out)
        MODEL_DIR.mkdir(exist_ok=True)
        for name in files:
            (Path(tmp) / name).replace(MODEL_DIR / name)
    print('Đã kiểm tra và cài mô hình dịch Anh – Việt.')


def run(cache_path):
    import ctranslate2
    import sentencepiece
    if not (MODEL_DIR / 'model.bin').is_file():
        sys.exit('Chưa có mô hình dịch. Chạy python3 scripts/ocr-worker.py --setup trước.')
    tokenizer = sentencepiece.SentencePieceProcessor(model_file=str(MODEL_DIR / 'sentencepiece.bpe.model'))
    translator = ctranslate2.Translator(str(MODEL_DIR), device='cpu', compute_type='int8', intra_threads=4)
    db = sqlite3.connect(cache_path)
    db.execute('CREATE TABLE IF NOT EXISTS phrases (hash BLOB PRIMARY KEY, vi TEXT NOT NULL)')
    for line in sys.stdin:
        texts = json.loads(line)
        keys = [hashlib.sha256((DIGEST + s).encode()).digest() for s in texts]
        rows = [db.execute('SELECT vi FROM phrases WHERE hash=?', (k,)).fetchone() for k in keys]
        positions = [i for i, row in enumerate(rows) if row is None]
        if positions:
            batch = [tokenizer.encode(texts[i], out_type=str) + ['</s>', 'en_XX'] for i in positions]
            results = translator.translate_batch(
                batch, target_prefix=[['vi_VN']] * len(batch), beam_size=1,
                replace_unknowns=True, max_input_length=0, max_decoding_length=320)
            with db:
                for i, result in zip(positions, results, strict=True):
                    output = result.hypotheses[0]
                    # Truncated sentences must go back to the original for review.
                    vi = tokenizer.decode(output).strip() if len(output) < 320 else ''
                    rows[i] = (vi,)
                    db.execute('INSERT OR REPLACE INTO phrases VALUES (?, ?)', (keys[i], vi))
        print(json.dumps([row[0] for row in rows]), flush=True)
    db.close()


if __name__ == '__main__':
    os.umask(0o077)
    PRIVATE.mkdir(exist_ok=True, mode=0o700)
    if sys.argv[1:2] == ['--setup']:
        install(sys.argv[2] if len(sys.argv) > 2 else None)
    elif len(sys.argv) == 2:
        run(sys.argv[1])
    else:
        sys.exit('Chạy python3 scripts/ocr-worker.py --setup hoặc npm run translate:ocr.')
