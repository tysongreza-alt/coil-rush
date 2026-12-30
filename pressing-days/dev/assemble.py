from pathlib import Path
p=Path(__file__).parent
s=(p/'template.html').read_text()
for n in ['engine.js','art.js','ui.js','pwa.js']:
    s=s.replace('<script src="'+n+'"></script>','<script>'+ (p/n).read_text()+'</script>')
(p/'index.html').write_text(s)
