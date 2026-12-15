"""Build deterministic Character Forge release archives and checksums."""
from pathlib import Path
import hashlib, json, subprocess, sys, zipfile

root = Path(__file__).resolve().parent
subprocess.run([sys.executable, str(root / 'package_app.py')], cwd=root, check=True)
manifest = json.loads((root / 'version.json').read_text(encoding='utf-8'))
version = manifest['version']
stamp = tuple(map(int, manifest['date'].split('-'))) + (0, 0, 0)
downloads = root / 'downloads'
downloads.mkdir(exist_ok=True)

def sha(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()

def archive(path, entries):
    with zipfile.ZipFile(path, 'w', compression=zipfile.ZIP_DEFLATED, compresslevel=9) as output:
        for name, file in sorted(entries):
            info = zipfile.ZipInfo(name, stamp)
            info.compress_type = zipfile.ZIP_DEFLATED
            info.external_attr = 0o100644 << 16
            output.writestr(info, file.read_bytes())
    with zipfile.ZipFile(path) as output:
        for name, file in entries:
            assert output.read(name) == file.read_bytes(), name

app = downloads / f'Character-Forge-v{version}.zip'
source = downloads / f'Character-Forge-v{version}-Source.zip'
app_names = ['Character Forge.html', 'README.md', 'RELEASE_NOTES.md', 'LICENSE', 'version.json', 'database-schema.json', 'DATABASE.md']
archive(app, [(name, root / name) for name in app_names])
extensions = {'.js', '.cjs', '.css', '.html', '.md', '.json', '.py'}
entries = [(p.name, p) for p in root.iterdir() if p.is_file() and (p.suffix in extensions or p.name in {'.gitattributes', '.gitignore', 'LICENSE'})]
entries += [(p.relative_to(root).as_posix(), p) for p in (root / 'qa').rglob('*') if p.is_file() and p.suffix in {'.cjs', '.js', '.md'}]
archive(source, entries)
files = [root / 'Character Forge.html', root / 'version.json', app, source]
(downloads / f'Character-Forge-v{version}-SHA256SUMS.txt').write_text(''.join(f'{sha(p)}  {p.relative_to(root).as_posix()}\n' for p in files), encoding='utf-8', newline='\n')
assert sha(root / 'Character Forge.html') == manifest['sha256']
print(f'Verified Character Forge {version}: app ZIP, source ZIP, manifest and checksums.')
