"""Run from any directory after changing a runtime file to rebuild the offline manifest."""
import hashlib
import json
from pathlib import Path
root = Path(__file__).resolve().parents[1]
paths = sorted([root / f for f in ['index.html', 'style.css', 'manifest.webmanifest']] + list((root/'src').glob('*.mjs')) + [p for p in (root/'art').rglob('*') if p.is_file()])
digest = hashlib.sha256()
for p in paths + [root/'sw.js']:
    digest.update(p.relative_to(root).as_posix().encode() + b'\0' + p.read_bytes())
release = digest.hexdigest()[:12]
(root/'release.js').write_text('self.RELEASE='+json.dumps(release)+';\nself.FILES='+json.dumps([p.relative_to(root).as_posix() for p in paths],indent=1)+';\n')
