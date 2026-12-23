"""Build and check the Windows installer and ZIP with a pinned Electron download."""
from hashlib import sha256
from pathlib import Path
from shutil import which
from subprocess import run
from tempfile import TemporaryDirectory
from urllib.request import urlretrieve
from zipfile import ZipFile
import json
import struct

ROOT = Path(__file__).resolve().parent
package = json.loads((ROOT / 'package.json').read_text(encoding='utf-8'))
VERSION = package['devDependencies']['electron']
DIGEST = '995589212d0daceb6e37e828dcc565765c343aba9bf2b7acbc4f912c8b1be3b3'
runtime = ROOT / 'build' / f'electron-v{VERSION}-win32-x64.zip'
artifact_prefix = package['productName'].replace(' ', '-')
output = ROOT / 'dist' / f'{artifact_prefix}-Windows-x64.zip'
npm = which('npm')
if not npm or not (ROOT / 'node_modules' / 'electron-builder').is_dir():
    raise SystemExit('Install Node.js and run npm ci before packaging.')
runtime.parent.mkdir(exist_ok=True)
if not runtime.exists():
    urlretrieve(f'https://github.com/electron/electron/releases/download/v{VERSION}/{runtime.name}', runtime)
if sha256(runtime.read_bytes()).hexdigest() != DIGEST:
    raise ValueError(f'Invalid Electron checksum. Check the download in {runtime}.')

# When given a custom distribution, electron-builder leaves the demo app in place.
with TemporaryDirectory(dir=runtime.parent) as stage, ZipFile(runtime) as source:
    source.extractall(stage, [name for name in source.namelist()
                              if name not in ('resources/default_app.asar', 'version')])
    run([npm, 'run', 'dist:win', '--', f'--config.electronDist={stage}'], cwd=ROOT, check=True)

installer = output.with_name(f"{artifact_prefix}-Setup-{package['version']}-x64.exe")
if not installer.is_file():
    raise ValueError(f'Missing installer at {installer}')
with ZipFile(output) as archive:
    if archive.testzip() is not None:
        raise ValueError('ZIP integrity check failed')
    binary = archive.read(package['productName'] + '.exe')
    offset = struct.unpack_from('<I', binary, 60)[0]
    assert binary[offset:offset+6] == b'PE\0\0\x64\x86'
    assert 'resources/default_app.asar' not in archive.namelist()
    app = archive.read('resources/app.asar')
    for name in package['build']['files']:
        if (ROOT / name).read_bytes() not in app:
            raise ValueError(f'Packaged {name} does not match the source')
print(f'Checked Windows x64 package at {output} and found installer at {installer}')
