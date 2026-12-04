"""Reproduce the photo-matched INA219 STEMMA QT board layout offline."""
from pathlib import Path
import hashlib,json,xml.etree.ElementTree as ET
root=Path(__file__).resolve().parents[2]
source=root/'asset-sources/adafruit-ina219/Adafruit INA219 STEMMA QT.brd'
raw=source.read_bytes()
assert hashlib.sha256(raw).hexdigest()=='2a114d101bf924a550649b8eadee45d16584debab93e88410f6f2ab86a05fb45'
board=ET.fromstring(raw).find('.//board')
def attrs(n):
    out=dict(n.attrib)
    for key in ['x','y','x1','y1','x2','y2','dx','dy','drill','diameter','width','radius','curve','size']:
        if key in out: out[key]=float(out[key])
    return out
packages={}
for library in board.findall('./libraries/library'):
    for p in library.findall('./packages/package'):
        packages[library.get('name')+':'+p.get('name')]={kind:[attrs(n) for n in p.findall(kind)] for kind in ['pad','smd','hole','wire','circle','rectangle']}
elements=[]
for e in board.findall('./elements/element'):
    entry=attrs(e);entry['footprint']=packages[e.get('library')+':'+e.get('package')];elements.append(entry)
signals=[{'name':s.get('name'),'contacts':[attrs(c) for c in s.findall('contactref')]} for s in board.findall('./signals/signal')]
header={s['name']:c['pad'] for s in signals for c in s['contacts'] if c['element']=='JP1'}
assert len(elements)==23 and header=={'GND':'2','SCL':'3','SDA':'4','VCC':'1','VIN+':'6','VIN-':'5'},header
tracks=[attrs(w) for w in board.findall('./signals/signal/wire') if w.get('layer')=='1']
assert not any(w.get('curve') for w in tracks)
layout={'source':{'author':'Limor Fried/Ladyada for Adafruit Industries','url':'https://github.com/adafruit/Adafruit-INA219-Current-Sensor-PCB','revision':'f7ef6a540648572549d64ff2b9b1932f17173e40','file':source.name,'sha256':hashlib.sha256(raw).hexdigest(),'license':'Creative Commons Attribution/Share-Alike; original README retained','changes':'Eagle board converted to layout JSON. Component heights and connector interiors are authored teaching envelopes, not supplied mechanical CAD.'},'units':'mm','outline':[attrs(w) for w in board.findall('./plain/wire') if w.get('layer')=='20'],'elements':elements,'signals':signals,'header':header,'tracks':tracks,'text':[dict(attrs(t),text=t.text or '') for t in board.findall('./plain/text') if t.get('layer')=='21']}
(root/'src/data/solar-meter-board-layout.json').write_text(json.dumps(layout,indent=2)+'\n')
print('Extracted',len(elements),'placements,',len(tracks),'top tracks and six labelled header nets')
