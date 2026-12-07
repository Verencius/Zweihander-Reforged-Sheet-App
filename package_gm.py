"""Build the offline GM Companion without changing Character Forge artifacts."""
from pathlib import Path
import re

root = Path(__file__).parent
html = (root / 'gm-index.html').read_text(encoding='utf-8-sig')
html = re.sub(r'<link rel="stylesheet" href="([^"]+)">', lambda m: '<style>' + (root / m[1]).read_text(encoding='utf-8-sig') + '</style>', html)
html = re.sub(r'<script src="([^"]+)"></script>', lambda m: '<script>' + (root / m[1]).read_text(encoding='utf-8-sig') + '</script>', html)
(root / 'GM Companion.html').write_text(html, encoding='utf-8')
print('Built standalone GM Companion.html')
