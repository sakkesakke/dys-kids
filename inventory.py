"""Record checksums for the vendored OCR bundles and licenses."""
import hashlib
import json
from pathlib import Path
from importlib.metadata import version

base = Path(__file__).resolve().parent
groups = [
    ('tesseract.js', '7.0.0', 'Apache-2.0',
     ['tesseract.min.js', 'worker.min.js', 'tesseract.min.js.LICENSE.txt', 'worker.min.js.LICENSE.txt']),
    ('tesseract.js-core', '7.0.0', 'Apache-2.0', ['tesseract-core-lstm.wasm.js']),
    ('tessdata_fast English model', None, 'Apache-2.0', ['eng.traineddata.gz', 'English-model-copyright.txt']),
]
components = []
for name, release, license_id, filenames in groups:
    files = []
    for filename in filenames:
        path = base / 'app' / 'ocr' / filename
        files.append({'path': str(path.relative_to(base)), 'sha256': hashlib.sha256(path.read_bytes()).hexdigest()})
    components.append({'name': name, 'version': release, 'license': license_id, 'files': files})
components.append({'name': 'Pillow', 'version': version('Pillow'), 'license': 'MIT-CMU', 'scope': 'build-only'})
(base / 'DEPENDENCY-INVENTORY.json').write_text(json.dumps({
    'scope': 'Top-level shipped OCR inputs and the Python image build dependency. Embedded transitives and the exact English model release are pending.',
    'components': components,
}, indent=2) + '\n')
(base / 'THIRD-PARTY-NOTICES.md').write_text(
    '# Third-party notices\n\n' +
    '\n'.join(f'- {c["name"]}: {c["license"]}. ' + ('Build dependency.' if c.get('scope') else 'See the license and notices in app/ocr/.') for c in components) +
    '\n\nThe bundle-specific notices list embedded license notices. The top-level inventory does not replace a complete transitive SBOM.\n'
)
