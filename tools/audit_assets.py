"""Inspect asset integrity and metadata without printing personal metadata values."""
from pathlib import Path
import gzip
import hashlib
import json

root = Path(__file__).resolve().parents[1]
images = []
models = []
for folder in ('app', 'brand'):
    for path in sorted((root / folder).rglob('*')):
        if not path.is_file() or path.suffix.lower() not in ('.png', '.webp', '.ico'):
            continue
        content = path.read_bytes()
        row = {'path': str(path.relative_to(root)), 'bytes': len(content),
               'sha256': hashlib.sha256(content).hexdigest()}
        # Pillow is an existing build dependency. Report key names, never metadata values.
        try:
            from PIL import Image
            with Image.open(path) as image:
                image.verify()
            with Image.open(path) as image:
                row.update({'dimensions': list(image.size),
                            'metadata_keys': sorted(image.info.keys()),
                            'exif_tag_ids': sorted(image.getexif().keys())})
                image.load()
            row['decodes'] = True
        except Exception as error:
            row['decodes'] = False
            row['error_type'] = type(error).__name__
        # Preserve authenticity chunks, whether or not Pillow understands them.
        row['authenticity_markers_present'] = any(marker in content for marker in (b'c2pa', b'jumb', b'caBX'))
        images.append(row)
for path in sorted((root / 'app/ocr').glob('*.traineddata.gz')):
    content = path.read_bytes()
    decoded = gzip.decompress(content)
    flags = content[3]
    offset = 10
    if flags & 4:
        offset += 2 + int.from_bytes(content[offset:offset + 2], 'little')
    filename_is_expected = None
    if flags & 8:
        name = content[offset:content.index(b'\0', offset)].decode('utf-8', errors='replace')
        filename_is_expected = name == path.name[:-3]
    models.append({'path': str(path.relative_to(root)), 'compressed_bytes': len(content),
                   'decoded_bytes': len(decoded), 'sha256': hashlib.sha256(content).hexdigest(),
                   'gzip_filename_present': bool(flags & 8), 'gzip_comment_present': bool(flags & 16),
                   'gzip_filename_is_expected_model_name': filename_is_expected,
                   'archive_integrity': 'passed'})
print('ASSET_AUDIT=' + json.dumps({'images': images, 'models': models}, sort_keys=True))
if len(models) != 5:
    raise SystemExit('Expected five OCR language model archives')
