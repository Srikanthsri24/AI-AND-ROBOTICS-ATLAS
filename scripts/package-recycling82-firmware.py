"""Package the exact checked Arduino folder for the static application's download."""
from pathlib import Path
from zipfile import ZipFile, ZipInfo, ZIP_DEFLATED
root = Path(__file__).resolve().parents[1] / 'public/project-files'
files = ('recycling_sorter.ino', 'R82Control.h', 'R82Calibration.h', 'README.txt')
with ZipFile(root / 'recycling_sorter.zip', 'w', compression=ZIP_DEFLATED, compresslevel=9) as archive:
    for name in files:
        info = ZipInfo('recycling_sorter/' + name, date_time=(2026, 12, 11, 0, 0, 0))
        info.compress_type = ZIP_DEFLATED
        info.external_attr = 0o644 << 16
        archive.writestr(info, (root / 'recycling_sorter' / name).read_bytes())
print('Packaged recycling_sorter.zip with all three source files and instructions.')
