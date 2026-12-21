"""Package the local web app and Electron runtime as a Windows x64 ZIP."""
from hashlib import sha256
from pathlib import Path
from urllib.request import urlretrieve
from zipfile import ZipFile, ZIP_DEFLATED
import json
import struct

ROOT = Path(__file__).resolve().parent
VERSION = json.loads((ROOT / 'package.json').read_text())['devDependencies']['electron']
DIGEST = '995589212d0daceb6e37e828dcc565765c343aba9bf2b7acbc4f912c8b1be3b3'
runtime = ROOT / 'build' / f'electron-v{VERSION}-win32-x64.zip'
output = ROOT / 'dist' / 'Serac-Roadmap-Windows-x64.zip'
files = ['index.html', 'style.css', 'app.js', 'analytics.js', 'serac.svg', 'desktop.cjs', 'package.json']
runtime.parent.mkdir(exist_ok=True)
output.parent.mkdir(exist_ok=True)
if not runtime.exists():
    urlretrieve(f'https://github.com/electron/electron/releases/download/v{VERSION}/{runtime.name}', runtime)
if sha256(runtime.read_bytes()).hexdigest() != DIGEST:
    raise ValueError(f'Invalid Electron checksum. Check the download in {runtime}.')

exe = 'Serac Roadmap.exe'
with ZipFile(runtime) as source, ZipFile(output, 'w', ZIP_DEFLATED, compresslevel=3) as dest:
    for name in source.namelist():
        if name == 'resources/default_app.asar':
            continue
        dest.writestr(exe if name == 'electron.exe' else name, source.read(name))
    for name in files:
        dest.write(ROOT / name, 'resources/app/' + name)
    dest.write(ROOT / 'README.md', 'README.txt')

with ZipFile(output) as archive:
    if archive.testzip() is not None:
        raise ValueError('ZIP integrity check failed')
    binary = archive.read(exe)
    offset = struct.unpack_from('<I', binary, 60)[0]
    assert binary[offset:offset+6] == b'PE\0\0\x64\x86'
    assert 'resources/default_app.asar' not in archive.namelist()
    for name in files:
        assert archive.read('resources/app/' + name) == (ROOT / name).read_bytes()
print(f'Checked Windows x64 package at {output}')
