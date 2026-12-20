"""Build a trial site with the already-published PharmaCalc 0.3.5 data only.

Inputs: the local build under dist/ and a directory containing the two published HTML files and pharmadl/*.bin.
Reads data elements only. Never copies an executable script from either portfolio
document. Pins the two public ZIP exports. No personal library is accepted.
"""
import argparse
import base64
from hashlib import sha256
from io import BytesIO
import json
from pathlib import Path
import re
import zipfile

ROOT = Path(__file__).resolve().parents[1]
parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('input', nargs='?', type=Path, default=ROOT/'private-library')
parser.add_argument('--ibcc-standalone', action='store_true',
                    help='Also write build/PharmaDesk-ibcc.html with all chapters for offline use and Android.')
args = parser.parse_args()
INPUT = args.input
DIST = ROOT / 'dist'
OUT = ROOT / 'build/trial'
PIN = '5c632dc8e5edf051791d3654966824868aca6cb9249d9d3e9c73631650f113d9'
COUNT = 1825
REG = 'if(location.protocol!=="file:" && "serviceWorker" in navigator) navigator.serviceWorker.register("./sw.js").catch(()=>{});'
META = r'<script id="pharma-database" [^>]*>(.*?)</script>'
BLOCK = r'<script type="application/octet-stream" id="rx-([0-9a-f]{64})">([A-Za-z0-9+/=]+)</script>'


def require(value, message):
    if not value:
        raise ValueError(message)


def metadata(html):
    groups = re.findall(META, html)
    require(len(groups) == 1, 'missing or ambiguous data')
    return json.loads(groups[0])


def tag(info):
    text = json.dumps(info, separators=(',', ':'))
    require('<' not in text, 'invalid manifest')
    return f'<script id="pharma-database" type="application/json" data-format="open" data-sha256="{PIN}">{text}</script>'


def checked(data, spec):
    require(set(spec) == {'sha256', 'size'} and len(data) == spec['size']
            and sha256(data).hexdigest() == spec['sha256'], 'invalid JSON hash/size')
    return json.loads(data.decode('utf-8'))


def unpack(encoded, spec):
    data = base64.b64decode(encoded, validate=True)
    with zipfile.ZipFile(BytesIO(data)) as z:
        entry, = z.infolist()
        require(entry.filename == spec['sha256'] + '.json' and not entry.is_dir()
                and not (entry.flag_bits & 1) and entry.compress_type == zipfile.ZIP_DEFLATED
                and entry.file_size == spec['size'] <= 24 * 1024**2, 'invalid ZIP entry')
        raw = z.read(entry)  # also verifies CRC-32
    return raw, checked(raw, spec)


def bundle():
    web = metadata((INPUT/'pharmapub.html').read_text())
    portable = (INPUT/'pharmalib.html').read_text()
    catalog = web['catalog']
    require(catalog == {'sha256': PIN, 'size': 668383}
            and metadata(portable) == {'catalog':catalog, 'inline': True}, 'different editions')
    catalog_bytes = base64.b64decode(web['catalogBase64'], validate=True)
    index = checked(catalog_bytes, catalog)
    listing = index['records']
    require(index['edition'] == 'monographs' and len(listing) == COUNT
            and set(index['chunks']) == {'records'}
            and all(r.get('name') and not set(r).intersection({'page','range','scan','image','sections'})
                    for r in listing), 'expected only monograph titles')
    step = index['chunks']['records']['step']
    files = index['chunks']['records']['files']
    require(step == 16 and len(files) == (COUNT+step-1)//step, 'unexpected chunk count')
    combined = [catalog, *files]
    blocks = re.findall(BLOCK, portable)
    require(len(blocks) == len(combined) == len(set(h for h,_ in blocks)), 'ZIP count mismatch')
    inline = [tag({'catalog': catalog, 'inline': True})]
    outputs = {}
    record_count = section_count = 0
    for i, ((digest, encoded), spec) in enumerate(zip(blocks, combined)):
        require(digest == spec['sha256'], 'unexpected ZIP group')
        raw, value = unpack(encoded, spec)
        if i == 0:
            require(raw == catalog_bytes, 'catalog mismatch')
        else:
            require(isinstance(value, list) and len(value) == min(step, COUNT-record_count), 'incomplete group')
            for sections in value:
                require(isinstance(sections, list) and sections, 'monograph is empty')
                for section in sections:
                    require(set(section) == {'title','text','titleVi','textVi'} and
                            all(isinstance(v,str) and v for v in section.values()), 'incomplete section')
                record_count += 1
                section_count += len(sections)
        outputs[digest+'.json'] = raw
        inline.append(f'<script type="application/octet-stream" id="rx-{digest}">{encoded}</script>')
    require(record_count == COUNT and index['coverage']['sections'] ==
            {'done':section_count,'total':section_count}, 'incorrect section count')
    source = (DIST/'index.html').read_text()
    # Expose only the data file identified by this build. The compact portable
    # HTML on Sites has a per-file limit and must never try to fetch over file:.
    ibcc = (DIST/'ibcc.bin').read_bytes()
    ibcc_tag = ('<script id="ibcc-pack" type="application/octet-stream" data-mode="hosted" '
                f'data-size="{len(ibcc)}" data-sha256="{sha256(ibcc).hexdigest()}"></script>')
    require(source.count(ibcc_tag) == 1 and b'<' not in ibcc, 'missing or mismatched IBCC pack')
    outputs['ibcc.bin'] = ibcc
    marker, = re.findall(r'<script id="pharma-database" [^>]*></script>', source)
    require(source.count(REG)==1 and source.count(marker)==1, 'build format changed')
    meta = {'catalog':catalog, 'standalone':True,
            'catalogBase64':base64.b64encode(catalog_bytes).decode('ascii')}
    for field,pinned in [('archive','e831ebff8f07b37daeedbb54484efcde3ab4775a6a728e497185bf4f0896d445'), ('extra','43775ef628e1d38cb5f6e2908d5aed0c505bf71e3c55daaa799ee46baf12b669')]:
        obj=web[field]
        require(obj['sha256']==pinned,'unknown archive')
        h=sha256()
        size=0
        for n in range(obj['parts']):
            file=f'{pinned}.{n}.bin'
            b=((INPUT/'pharmadl')/file).read_bytes()
            h.update(b)
            size+=len(b)
            outputs[file]=b
        require(h.hexdigest()==pinned and size==obj['size'],'ZIP mismatch')
        meta[field]={'sha256':pinned,'size':size,'parts':obj['parts']}
    # Enable Sites identity only in the hosted web build. The portable HTML
    # and other distributions never call a remote preferences service.
    published = source.replace(marker, tag(meta)).replace(
        '<head>', '<head><meta name="pharmacalc-sync" content="/api/pins">', 1)
    offline = re.sub(r'<link rel="manifest"[^>]*><link rel="apple-touch-icon"[^>]*>', '', source.replace(REG,''))
    offline = offline.replace(marker,'\n'.join(inline))
    require('rel="manifest"' not in offline and REG not in offline, 'portable still needs server')
    outputs['index.html'] = published.encode()
    outputs['PharmaDesk.html'] = offline.replace(ibcc_tag, ibcc_tag.replace('"hosted"', '"limited"')).encode()
    for name in ('NOTICE.txt','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png'):
        outputs[name] = (DIST/name).read_bytes()
    sw = (ROOT/'public/sw.js').read_text()
    require(sw.count('HANDBOOK_SHA256')==1 and sw.count('BUILD_ID')==1, 'unexpected worker format')
    sw = sw.replace('HANDBOOK_SHA256','catalog:'+PIN)
    version = sha256(outputs['index.html'] + sw.encode() + outputs['manifest.webmanifest']).hexdigest()[:12]
    outputs['sw.js'] = sw.replace('BUILD_ID',version).encode()
    OUT.mkdir(parents=True, exist_ok=True)
    require(not any(f.name not in outputs or f.is_symlink() for f in OUT.iterdir()), 'unexpected output file')
    for name, data in outputs.items():
        require(len(data) < 25 * 1024**2, 'individual file limit exceeded')
        (OUT/name).write_bytes(data)
        require((OUT/name).read_bytes() == data, 'readback mismatch: '+name)
    require(metadata((OUT/'index.html').read_text()) == meta and
            re.findall(BLOCK,(OUT/'PharmaDesk.html').read_text()) == blocks, 'data readback mismatch')
    if args.ibcc_standalone:
        inline_ibcc = ibcc_tag.replace('"hosted"', '"inline"').replace('</script>', ibcc.decode('ascii')+'</script>')
        full = offline.replace(ibcc_tag, inline_ibcc).encode()
        dest = OUT.parent/'PharmaDesk-ibcc.html'
        require(full.count(ibcc) == 1, 'missing inline IBCC')
        dest.write_bytes(full)
        require(dest.read_bytes() == full, 'IBCC standalone readback mismatch')
        print('Full standalone', dest, len(full), 'bytes')
    print(f'{record_count} records, {section_count} bilingual sections, {len(files)} groups + catalog verified')
    print(f'{len(outputs)} files, {sum(map(len,outputs.values()))} bytes. Worker {version}, {OUT}')


if __name__ == '__main__':
    bundle()
