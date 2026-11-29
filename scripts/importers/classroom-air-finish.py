"""Offline visual finish from the vendored Adafruit Eagle source.
Electrical artwork is source-derived. Font rasterisation is a teaching approximation.
"""
import xml.etree.ElementTree as E,json,math,hashlib
from pathlib import Path
root=Path(__file__).resolve().parents[2]
source=root/'public/models/hardware/classroom-air-source/Adafruit-PMSA003I.brd'
raw=source.read_bytes()
assert hashlib.sha1(b'blob '+str(len(raw)).encode()+b'\0'+raw).hexdigest()=='4bb8b13a0ffa18c63b7114b435e9f7f16ed7f8f8'
b=E.fromstring(raw).find('.//board')
result={'source':'Adafruit-PMSA003I-PCB / Adafruit-PMSA003I.brd','license':'CC BY-SA 3.0','changes':'Top copper, pads and silkscreen transformed into board coordinates; text rendered with a substitute local font. This is visual finish, not fabrication output.','wires':[],'pads':[],'circles':[],'texts':[],'vias':[]}
def number(n,key,default=0):return float(n.get(key,str(default)))
def rotation(n):
 r=n.get('rot','R0');assert 'M' not in r,r
 return float(r.replace('S','').replace('R',''))
def transform(x,y,origin=(0,0),angle=0):
 a=math.radians(angle);return [origin[0]+x*math.cos(a)-y*math.sin(a),origin[1]+x*math.sin(a)+y*math.cos(a)]
def graphics(parent,origin=(0,0),angle=0):
 for w in parent.findall('wire'):
  if w.get('layer')!='21':continue
  result['wires'].append({'a':transform(number(w,'x1'),number(w,'y1'),origin,angle),'b':transform(number(w,'x2'),number(w,'y2'),origin,angle),'width':number(w,'width',.12),'curve':number(w,'curve'),'kind':'silk'})
 for c in parent.findall('circle'):
  if c.get('layer')=='21':result['circles'].append({'at':transform(number(c,'x'),number(c,'y'),origin,angle),'radius':number(c,'radius'),'width':number(c,'width',.12)})
 for t in parent.findall('text'):
  if t.get('layer')=='21' and t.text and not t.text.startswith('>'):result['texts'].append({'at':transform(number(t,'x'),number(t,'y'),origin,angle),'size':number(t,'size',1),'angle':angle+rotation(t),'align':t.get('align','bottom-left'),'text':t.text})
graphics(b.find('plain'))
libs={l.get('name'):{p.get('name'):p for p in l.findall('./packages/package')}for l in b.findall('./libraries/library')}
for element in b.findall('./elements/element'):
 if 'M' in element.get('rot',''):continue # mirrored decorative artwork belongs to the bottom face
 origin=(number(element,'x'),number(element,'y'));angle=rotation(element);package=libs[element.get('library')][element.get('package')];graphics(package,origin,angle)
 for pad in [*package.findall('pad'),*package.findall("smd[@layer='1']")]:
  through=pad.tag=='pad';drill=number(pad,'drill');diam=number(pad,'diameter',drill+1)
  result['pads'].append({'at':transform(number(pad,'x'),number(pad,'y'),origin,angle),'width':diam if through else number(pad,'dx'),'height':diam if through else number(pad,'dy'),'drill':drill,'angle':angle+rotation(pad),'shape':pad.get('shape','round') if through else 'square'})
for signal in b.findall('./signals/signal'):
 for w in signal.findall("wire[@layer='1']"):
  result['wires'].append({'a':[number(w,'x1'),number(w,'y1')],'b':[number(w,'x2'),number(w,'y2')],'width':number(w,'width'),'curve':number(w,'curve'),'kind':'copper'})
 for v in signal.findall('via'):result['vias'].append({'at':[number(v,'x'),number(v,'y')],'drill':number(v,'drill'),'diameter':number(v,'diameter',number(v,'drill')+.3)})
assert sum(w['kind']=='copper'for w in result['wires'])==164
assert len(result['vias'])==29
(root/'src/data/classroom-air-board-finish.json').write_text(json.dumps(result,separators=(',',':'))+'\n')
print('Extracted',len(result['wires']),'wire segments,',len(result['pads']),'pads,',len(result['texts']),'silkscreen strings,',len(result['vias']),'vias')
