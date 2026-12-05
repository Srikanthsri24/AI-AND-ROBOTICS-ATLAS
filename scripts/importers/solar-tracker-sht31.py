"""Offline source-layout extraction for the pictured STEMMA QT SHT31-D."""
from pathlib import Path
import hashlib,json,xml.etree.ElementTree as ET
root=Path(__file__).resolve().parents[2]
source=root/'asset-sources/solar-tracker-sht31/Adafruit SHT31-D STEMMA QT Breakout.brd'
raw=source.read_bytes()
digest=hashlib.sha256(raw).hexdigest()
assert digest=='bf37330d46a9f6ef9a0516d99991d94d1f1447412caadaed982c892c748d6c10'
b=ET.fromstring(raw).find('.//board')
def attrs(n):
    a=dict(n.attrib)
    for k in ['x','y','x1','y1','x2','y2','dx','dy','width','drill','diameter','curve','radius','size']:
        if k in a:a[k]=float(a[k])
    return a
packages={}
for lib in b.findall('./libraries/library'):
    for p in lib.findall('./packages/package'):
        packages[lib.get('name')+':'+p.get('name')]={k:[attrs(n) for n in p.findall(k)] for k in ['pad','smd','hole','wire','circle','rectangle']}
elements=[dict(attrs(e),footprint=packages[e.get('library')+':'+e.get('package')]) for e in b.findall('./elements/element')]
signals=[{'name':s.get('name'),'contacts':[attrs(c) for c in s.findall('contactref')]} for s in b.findall('./signals/signal')]
header={c['pad']:s['name'] for s in signals for c in s['contacts'] if c['element']=='JP1'}
assert header=={'4':'SDA','3':'SCL','2':'GND','1':'VCC','6':'!RESET','7':'ALERT','5':'ADDR'}
tracks=[attrs(w) for w in b.findall('./signals/signal/wire') if w.get('layer') in ['1','16']]
assert not any(w.get('curve') for w in tracks)
out={'source':{'url':'https://github.com/adafruit/Adafruit-SHT31-Sensor-Breakout-PCB','file':source.name,'sha256':digest,'author':'Limor Fried/Ladyada for Adafruit Industries','license':'CC BY-SA 3.0; upstream README and full license retained','adaptation':'Source XY, pads, copper and thermal slots retained; heights and connector interiors are authored teaching envelopes.'},'units':'mm','width':25.4,'height':17.78,'elements':elements,'signals':signals,'header':header,'tracks':tracks,'outline':[attrs(w) for w in b.findall('./plain/wire') if w.get('layer')=='20'],'holes':[attrs(h) for h in b.findall('./plain/hole')],'text':[dict(attrs(t),text=t.text or '') for t in b.findall('./plain/text') if t.get('layer')=='21']}
(root/'src/data/solar-tracker-sht31-layout.json').write_text(json.dumps(out,indent=2)+'\n')
print('Extracted',len(elements),'source placements,',len(tracks),'tracks, seven header nets and actual thermal slots')
