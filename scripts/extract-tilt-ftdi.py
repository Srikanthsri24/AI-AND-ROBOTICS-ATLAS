"""Pinned Adafruit FTDI Friend Rev B Eagle -> attributed educational layout."""
from pathlib import Path
import xml.etree.ElementTree as E,json,math,hashlib
root=Path(__file__).resolve().parents[1];folder=root/'asset-sources/tilt-snapshot/ftdi';raw=(folder/'board.brd').read_bytes();b=E.fromstring(raw).find('./drawing/board');packages={(l.get('name'),p.get('name')):p for l in b.findall('./libraries/library') for p in l.findall('./packages/package')};nets={(c.get('element'),c.get('pad')):s.get('name') for s in b.findall('./signals/signal') for c in s.findall('contactref')}
def point(e,x,y):
 rot=e.get('rot','R0');a=math.radians(float(rot.replace('M','').replace('R','')));x=float(x)*(-1 if rot.startswith('M') else 1);y=float(y)
 return [float(e.get('x'))+x*math.cos(a)-y*math.sin(a),float(e.get('y'))+x*math.sin(a)+y*math.cos(a)]
# Pinguin custom layers already encode the physical face. Mirroring transforms
# their coordinates, but only standard Eagle paired layers swap faces.
def layer(e,n):
 n=str(n);return {'1':'16','16':'1','21':'22','22':'21'}.get(n,n) if e.get('rot','').startswith('M') else n
elements=[];rects=[]
for e in b.findall('./elements/element'):
 package=packages[e.get('library'),e.get('package')];pads=[]
 for p in package:
  if p.tag not in ['pad','smd']:continue
  x,y=point(e,p.get('x'),p.get('y'));pads.append({**p.attrib,'kind':p.tag,'boardX':x,'boardY':y,'effectiveLayer':layer(e,p.get('layer','1')),'net':nets.get((e.get('name'),p.get('name')))})
 elements.append({**e.attrib,'pads':pads})
 for r in package.findall('rectangle'):
  if r.get('layer') not in ['21','22','170','171']:continue
  x1,y1,x2,y2=map(float,[r.get('x1'),r.get('y1'),r.get('x2'),r.get('y2')]);rects.append({'element':e.get('name'),'layer':layer(e,r.get('layer')),'corners':[point(e,x,y) for x,y in [(x1,y1),(x2,y1),(x2,y2),(x1,y2)]]})
tracks=[{**w.attrib,'net':s.get('name')}for s in b.findall('./signals/signal')for w in s.findall('wire') if w.get('layer') in ['1','16']];vias=[{**v.attrib,'net':s.get('name')}for s in b.findall('./signals/signal')for v in s.findall('via')]
out={'source':'https://github.com/adafruit/Adafruit_FTDI-Friend-PCB','revision':(folder/'commit.txt').read_text().strip(),'file':'Adafruit FTDI Friend Rev B.brd','sourceSha256':hashlib.sha256(raw).hexdigest(),'license':'CC BY-SA 3.0','licenseURI':'https://creativecommons.org/licenses/by-sa/3.0/','attribution':'Designed by Limor Fried/Ladyada for Adafruit Industries. PCB outline, pad, via, copper and Pinguin silkscreen coordinates adapted by Atlas from the pinned Rev B Eagle layout. 3D package/connector envelopes and fitted-header geometry are authored teaching references.','width':17.78,'length':25.4,'thickness':1.6,'outline':[w.attrib for w in b.findall('./plain/wire') if w.get('layer')=='20'],'elements':elements,'tracks':tracks,'vias':vias,'silkRects':rects}
(root/'src/data/tilt-ftdi-layout.json').write_text(json.dumps(out,separators=(',',':'))+'\n')
(root/'public/third-party/adafruit-ftdi-friend/DERIVATION.txt').write_text(f'Source: {out["source"]}\nRevision: {out["revision"]}\nLicense: {out["license"]} ({out["licenseURI"]})\n\n{out["attribution"]}\n\nOriginal README and license are retained alongside this notice. The derived layout and 3D adaptation are distributed under CC BY-SA 3.0. Photographs remain reference materials with their respective original rights.\n')
print('Pinned FTDI layout:',len(elements),'elements,',len(tracks),'tracks,',len(vias),'vias,',len(rects),'silkscreen rectangles')
