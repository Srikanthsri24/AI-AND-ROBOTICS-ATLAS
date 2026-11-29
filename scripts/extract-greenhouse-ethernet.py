"""Extract official Eagle dimensions/pad centres, not inferred photo coordinates."""
from pathlib import Path
import hashlib,json,math,re,xml.etree.ElementTree as ET
ROOT=Path(__file__).resolve().parents[1]
source=ROOT/'public/project-files/greenhouse-hardware/ethernet-shield-2.brd'
r=ET.parse(source).getroot();board=r.find('./drawing/board')
packages={(lib.get('name'),p.get('name')):p for lib in board.findall('./libraries/library') for p in lib.findall('./packages/package')}
net={(n.get('element'),n.get('pad')):s.get('name') for s in board.findall('./signals/signal') for n in s.findall('contactref')}
def num(n,k,default=0):return float(n.get(k,default))
def rotation(n):
 value=n.get('rot','R0')
 if 'M' in value:raise ValueError('Mirrored footprint requires explicit handling')
 return float(re.search(r'[-\d.]+',value).group())
def point(x,y,e):
 a=math.radians(rotation(e));return [round(num(e,'x')+x*math.cos(a)-y*math.sin(a),8),round(num(e,'y')+x*math.sin(a)+y*math.cos(a),8)]
def path(w):
 x1,y1,x2,y2=[num(w,k) for k in ['x1','y1','x2','y2']];angle=math.radians(num(w,'curve'))
 if not angle:return [[x1,y1],[x2,y2]]
 dx,dy=x2-x1,y2-y1;factor=1/(2*math.tan(angle/2));cx,cy=(x1+x2)/2-dy*factor,(y1+y2)/2+dx*factor
 a=math.atan2(y1-cy,x1-cx);radius=math.hypot(x1-cx,y1-cy);steps=max(2,math.ceil(abs(angle)/math.radians(5)))
 return [[round(cx+radius*math.cos(a+angle*i/steps),8),round(cy+radius*math.sin(a+angle*i/steps),8)] for i in range(steps+1)]
outline=[]
for w in board.findall('./plain/wire'):
 if w.get('layer')=='20':outline.extend(path(w)[:-1])
elements=[];pads=[];smds=[]
for e in board.findall('./elements/element'):
 package=packages[(e.get('library'),e.get('package'))];name=e.get('name')
 elements.append(dict(name=name,package=e.get('package'),value=e.get('value'),x=num(e,'x'),y=num(e,'y'),rotation=rotation(e)))
 for p in package.findall('pad'):
  x,y=point(num(p,'x'),num(p,'y'),e);pads.append(dict(element=name,name=p.get('name'),x=x,y=y,drill=num(p,'drill'),diameter=num(p,'diameter',num(p,'drill')+.8),net=net.get((name,p.get('name')),'')))
 for p in package.findall('smd'):
  x,y=point(num(p,'x'),num(p,'y'),e);smds.append(dict(element=name,name=p.get('name'),x=x,y=y,dx=num(p,'dx'),dy=num(p,'dy'),rotation=(rotation(e)+rotation(p))%360,net=net.get((name,p.get('name')),'')))
traces=[];vias=[]
for s in board.findall('./signals/signal'):
 for w in s.findall('wire'):
  if w.get('layer') in ['1','16']:traces.append(dict(points=path(w),width=num(w,'width'),layer=int(w.get('layer'))))
 for v in s.findall('via'):vias.append(dict(x=num(v,'x'),y=num(v,'y'),drill=num(v,'drill'),diameter=num(v,'diameter',num(v,'drill')+.4)))
holes=[dict(x=num(h,'x'),y=num(h,'y'),drill=num(h,'drill')) for h in board.findall('./plain/hole')]
output=dict(source='Arduino Ethernet Shield 2 V2 official Eagle CAD',sourceUrl='https://docs.arduino.cc/static/0b6a0c1161bd080e3749d3c636864afa/A000024-cad-files.zip',sourceSha256=hashlib.sha256(source.read_bytes()).hexdigest(),license='CC-BY-SA-4.0',units='mm',scope='Exact 2D footprint and route positions; authored 3D component envelopes.',outline=outline,holes=holes,elements=elements,pads=pads,smds=smds,traces=traces,vias=vias)
(ROOT/'src/data/greenhouse-ethernet-layout.json').write_text(json.dumps(output,indent=2)+'\n')
print(json.dumps({k:len(output[k]) for k in ['outline','holes','elements','pads','smds','traces','vias']}))
