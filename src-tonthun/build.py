"""รวม shell.html + engine.js + app.js เป็นไฟล์เดียว แล้วเขียนทับ ../tonthun/index.html
วิธีใช้: python build.py  (รันในโฟลเดอร์ src-tonthun)"""
from pathlib import Path
here = Path(__file__).resolve().parent
rd = lambda n: (here / n).read_text(encoding='utf-8')
out = rd('shell.html').replace('%%ENGINE%%', rd('engine.js')).replace('%%APP%%', rd('app.js'))
(here.parent / 'tonthun' / 'index.html').write_text(out, encoding='utf-8', newline='\n')
print('built tonthun/index.html', len(out.encode('utf-8')), 'bytes')
