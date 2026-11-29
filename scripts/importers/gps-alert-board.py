"""Extract the manufacturer's UART GPS board; retain millimetre placements."""
from pathlib import Path
import hashlib, json, xml.etree.ElementTree as ET
root = Path(__file__).resolve().parents[2]
source = root / 'public/models/hardware/gps-alert-source/Adafruit Ultimate GPS.brd'
raw = source.read_bytes()
blob = hashlib.sha1(b'blob '+str(len(raw)).encode()+b'\0'+raw).hexdigest()
assert blob == 'b8504ec91cb26448a73c1e50f2e041a8a5cc4137', blob
board = ET.fromstring(raw).find('.//board')
def attrs(node):
    result = dict(node.attrib)
    for key in ['x','y','x1','y1','x2','y2','dx','dy','drill','diameter','width','radius','curve']:
        if key in result: result[key] = float(result[key])
    return result
elements = [attrs(e) for e in board.findall('./elements/element')]
used = {e['library']+':'+e['package'] for e in elements}
packages = {}
for library in board.findall('./libraries/library'):
    for package in library.findall('./packages/package'):
        key = library.get('name')+':'+package.get('name')
        if key in used:
            packages[key] = {kind:[attrs(n) for n in package.findall(kind)] for kind in ['pad','smd','hole','wire','circle','rectangle']}
signals = [{'name':s.get('name'),'contacts':[attrs(c) for c in s.findall('contactref')]} for s in board.findall('./signals/signal')]
header = {s['name']:c['pad'] for s in signals for c in s['contacts'] if c['element']=='JP1'}
assert header == {'FIX':'6','GND':'3','3.3V':'9','ENABLE':'8','VIN':'2','VBACKUP':'7','TX':'5','RX':'4','1PPS':'1'}
outline = [attrs(w) for w in board.findall('./plain/wire') if w.get('layer')=='20']
assert len(outline)==8 and len(elements)==22
tracks = [{key:w.get(key) for key in ['x1','y1','x2','y2','width']} for w in board.findall('./signals/signal/wire') if w.get('layer')=='1']
assert all(not w.get('curve') for w in board.findall('./signals/signal/wire') if w.get('layer')=='1')
layout = {'source':{'author':'Adafruit Industries','url':'https://github.com/adafruit/Adafruit-Ultimate-GPS','boardGitBlob':blob,'sha256':hashlib.sha256(raw).hexdigest(),'license':'CC BY-SA 3.0','revision':'Legacy FGPMMOPA6H UART breakout; not the current PA1616S revision or USB board.','changes':'Extracted Eagle placements and footprints. Heights and finishes require separately documented visual modelling.'},'units':'mm','outline':outline,'elements':elements,'packages':packages,'signals':signals,'header':header,'tracks':tracks}
out = root / 'src/data/gps-alert-board-layout.json'
out.write_text(json.dumps(layout,indent=2)+'\n')
print('Extracted GPS UART board:',len(elements),'placements, nine independently mapped header contacts')
