"""Extract manufacturer Eagle geometry for the wearable scope, in millimetres.
Pin identities come from source contactrefs, not a hand-drawn pinout.
"""
from pathlib import Path
import hashlib,json,math,xml.etree.ElementTree as ET
root=Path(__file__).resolve().parents[2]
sources=root/'asset-sources/wearable-scope'
def numeric(n):
 out=dict(n.attrib)
 for k in ['x','y','x1','x2','y1','y2','dx','dy','drill','diameter','width','curve','size','radius']:
  if k in out:out[k]=float(out[k])
 return out
def extract(file,key,url,revision,headers,centre):
 raw=(sources/file).read_bytes();b=ET.fromstring(raw).find('.//board');lib={}
 for l in b.findall('./libraries/library'):
  for p in l.findall('./packages/package'):
   lib[l.get('name')+':'+p.get('name')]={kind:[numeric(q) for q in p.findall(kind)] for kind in ['pad','smd','hole','wire','rectangle','circle']}
 elements=[dict(numeric(e),footprint=lib[e.get('library')+':'+e.get('package')])for e in b.findall('./elements/element') if e.get('package')!='FRAME']
 signals=[{'name':s.get('name'),'contacts':[numeric(c)for c in s.findall('contactref')]}for s in b.findall('./signals/signal')]
 pads=[]
 for e in elements:
  angle=float(e.get('rot','R0').replace('MR','').replace('R',''))*math.pi/180;mir=-1 if 'M'in e.get('rot','')else 1
  for p in e['footprint']['pad']:
   x,y=p['x']*mir,p['y'];point=[e['x']+x*math.cos(angle)-y*math.sin(angle),e['y']+x*math.sin(angle)+y*math.cos(angle)]
   nets=[s['name']for s in signals if any(c['element']==e['name']and c['pad']==p['name']for c in s['contacts'])]
   pads.append(dict(p,element=e['name'],at=point,net=nets[0] if nets else 'NC',header=e['name']in headers))
 data={'source':{'url':url,'revision':revision,'file':file,'sha256':hashlib.sha256(raw).hexdigest(),'attribution':'Arduino Nano hardware by Arduino; OLED hardware by Limor Fried/Ladyada for Adafruit Industries. Upstream notices retained in asset-sources/wearable-scope.','changes':'Source outline, drills, placements, tracks and net identities extracted. Component heights and connector interiors are authored teaching geometry, not manufacturer mechanical CAD.'},'units':'mm','centre':centre,'outline':[numeric(w)for w in b.findall('./plain/wire')if w.get('layer')=='20'],'holes':[numeric(h)for h in b.findall('./plain/hole')],'elements':elements,'pads':pads,'signals':signals,'tracks':[dict(numeric(w),net=s.get('name'))for s in b.findall('./signals/signal')for w in s.findall('wire')if w.get('layer')in['1','16']],'silk':[dict(numeric(t),text=t.text or '')for t in b.findall('./plain/text')if t.get('layer')in['21','22']]}
 out=root/'src/data'/('scope-'+key+'-layout.json');out.write_text(json.dumps(data,indent=2)+'\n');print(out.name,len(elements),'elements',sum(p['header']for p in pads),'header contacts',len(data['tracks']),'tracks',data['source']['sha256'])
extract('NanoV3.3.brd','nano','https://content.arduino.cc/assets/Nano-reference.zip','Official Nano V3.3 archive',['J1','J2'],[21.59,8.89])
extract('Adafruit 128x64 Mono OLED PCB v2.brd','oled','https://github.com/adafruit/Adafruit-128x64-Monochrome-OLED-PCB','51ef8e242dcf460d5effc298d8565110624e6b23',['JP1'],[19,14.25])
