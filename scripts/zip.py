import base64, json, sys, zipfile
from pathlib import Path
job=json.load(sys.stdin)
m=job['m']
root=Path(m['dir'])
files={f:(root/f).read_bytes() for f in [*m['files'],'manifest.json']}
if m.get('inlineImage'):
    # Canvas pixel reads can be blocked for sibling file:// URLs.
    # Embed the same WebP once, in the offline loader.
    image=files.pop(m['inlineImage'])
    files['assets/source.js']=b"const originalSource='data:image/webp;base64,"+base64.b64encode(image)+b"'"
    manifest=json.loads(files['manifest.json'])
    manifest['files'].remove(manifest.pop('inlineImage'))
    files['manifest.json']=json.dumps(manifest,indent=2).encode()
files['LivelyInfo.json']=json.dumps(job['info'],indent=2).encode()
dest=Path('dist')/m['zip']
with zipfile.ZipFile(dest,'w') as z:
    for name,data in sorted(files.items()):
        z.writestr(zipfile.ZipInfo(name),data,compress_type=zipfile.ZIP_DEFLATED)
with zipfile.ZipFile(dest) as z:
    assert z.testzip() is None and all(z.read(n)==v for n,v in files.items())
