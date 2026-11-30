"""Extract the photographed Adafruit SHT31-D STEMMA QT revision offline.
Retains actual mounting holes, isolation slot, placements, pin nets and routes.
Component body heights are visual estimates and are not supplied by Eagle.
"""
from pathlib import Path
import hashlib,json,xml.etree.ElementTree as E
root=Path(__file__).resolve().parents[2]
source=root/'asset-sources/pi-climate/Adafruit SHT31-D STEMMA QT Breakout.brd'
raw=source.read_bytes();board=E.fromstring(raw).find('.//board')
def attrs(n):
 d=dict(n.attrib)
 for k in ['x','y','x1','y1','x2','y2','dx','dy','drill','diameter','width','curve','radius']:
  if k in d:d[k]=float(d[k])
 return d
elements=[attrs(n) for n in board.findall('./elements/element')]
used={e['library']+':'+e['package'] for e in elements};packages={}
for lib in board.findall('./libraries/library'):
 for p in lib.findall('./packages/package'):
  key=lib.get('name')+':'+p.get('name')
  if key in used:packages[key]={kind:[attrs(n) for n in p.findall(kind)] for kind in ['pad','smd','hole','wire','circle','rectangle']}
signals=[{'name':s.get('name'),'contacts':[attrs(n) for n in s.findall('contactref')]} for s in board.findall('./signals/signal')]
header={s['name']:c['pad'] for s in signals for c in s['contacts'] if c['element']=='JP1'}
assert header=={'SDA':'4','SCL':'3','GND':'2','VCC':'1','!RESET':'6','ALERT':'7','ADDR':'5'}
outline=[attrs(n) for n in board.findall('./plain/wire') if n.get('layer')=='20'];assert len(outline)==16
assert len(elements)==18
tracks=[{k:n.get(k) for k in ['x1','y1','x2','y2','width']} for n in board.findall('./signals/signal/wire') if n.get('layer')=='1']
assert not any(n.get('curve') for n in board.findall('./signals/signal/wire') if n.get('layer')=='1')
data={'source':{'author':'Adafruit Industries / Limor Fried','url':'https://github.com/adafruit/Adafruit-SHT31-Sensor-Breakout-PCB','revision':(root/'asset-sources/pi-climate/sht31-revision.txt').read_text().strip(),'file':source.name,'sha256':hashlib.sha256(raw).hexdigest(),'boardGitBlob':hashlib.sha1(b'blob '+str(len(raw)).encode()+b'\0'+raw).hexdigest(),'license':'CC BY-SA 3.0; original README and license retained in asset-sources/pi-climate','changes':'Eagle XY placements, footprint pads, traces and outline extracted. Heights, finishes and fitted header are separately authored visual estimates.'},'units':'mm','outline':outline[:8],'isolationSlot':outline[8:],'holes':[attrs(n) for n in board.findall('./plain/hole')],'elements':elements,'packages':packages,'header':header,'signals':signals,'tracks':tracks}
(root/'src/data/pi-climate-sensor-layout.json').write_text(json.dumps(data,indent=2)+'\n')
print('SHT31 QT:',len(elements),'placements;',len(tracks),'top routes; seven individual net-mapped pins; actual isolation slot')
