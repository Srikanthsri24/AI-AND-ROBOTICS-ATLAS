"""Extract Adafruit's Eagle board into an offline model layout (millimetres).
Input is the vendored manufacturer board; no component heights are inferred.
"""
from pathlib import Path
import hashlib,json,xml.etree.ElementTree as ET
root=Path(__file__).resolve().parents[2]
source=root/'public/models/hardware/classroom-air-source/Adafruit-PMSA003I.brd'
board=ET.parse(source).find('.//board')
def attributes(node):
    result={}
    for key,value in node.attrib.items():
        if key not in {'name','value','library','package','rot','shape','element','pad'}:
            try:value=float(value)
            except ValueError:pass
        result[key]=value
    return result
packages={}
for library in board.findall('./libraries/library'):
    for package in library.findall('./packages/package'):
        physical=any(package.findall(kind) for kind in ['pad','smd','hole'])
        packages[library.get('name')+':'+package.get('name')]={kind:[attributes(n) for n in package.findall(kind)] for kind in ['pad','smd','hole','wire','circle','rectangle']} if physical else {'artworkOnly':True}
elements=[attributes(e) for e in board.findall('./elements/element')]
used={e['library']+':'+e['package'] for e in elements}
layout={'source':{'author':'Adafruit Industries','url':'https://github.com/adafruit/Adafruit-PMSA003I-PCB','boardGitBlob':'4bb8b13a0ffa18c63b7114b435e9f7f16ed7f8f8','sha256':hashlib.sha256(source.read_bytes()).hexdigest(),'license':'CC BY-SA 3.0','changes':'Eagle attributes extracted to JSON. Decorative-only package graphics omitted; original placements retained. Physical component heights are not supplied by this layout.'},'units':'mm','outline':[attributes(w) for w in board.findall('./plain/wire') if w.get('layer')=='20'],'elements':elements,'packages':{name:packages[name] for name in sorted(used)},'signals':[{'name':s.get('name'),'contacts':[attributes(c) for c in s.findall('contactref')]} for s in board.findall('./signals/signal')]}
out=root/'src/data/classroom-air-board-layout.json'
assert len(layout['outline'])==6
assert len(elements)==31,len(elements)
assert hashlib.sha1(b'blob '+str(len(source.read_bytes())).encode()+b'\0'+source.read_bytes()).hexdigest()==layout['source']['boardGitBlob']
assert max(float(w['x1']) for w in layout['outline'])==35.56
assert max(float(w['y1']) for w in layout['outline'])==50.8
header={s['name']:next(c['pad'] for c in s['contacts'] if c['element']=='JP3') for s in layout['signals'] if any(c['element']=='JP3' for c in s['contacts'])}
assert header=={'GND':'3','SDA':'5','SCL':'4','3.3V':'2','VCC':'1','RESET':'6','SET':'7'}
out.write_text(json.dumps(layout,indent=2)+'\n')
print('Extracted',len(elements),'placements and',len(used),'packages to',out.name)
