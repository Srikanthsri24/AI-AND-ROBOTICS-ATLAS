"""Reproduce the Mega Rev3e teaching layout from Arduino's retained Eagle CAD."""
import hashlib,json,pathlib,xml.etree.ElementTree as E,math
root=pathlib.Path(__file__).resolve().parents[1]
source=root/'asset-sources/arduino-mega2560/MEGA2560_Rev3e.brd'
b=E.parse(source).getroot().find('./drawing/board')
packages={(l.get('name'),p.get('name')):p for l in b.findall('libraries/library') for p in l.findall('packages/package')}
nets={(r.get('element'),r.get('pad')):s.get('name')for s in b.findall('signals/signal')for r in s.findall('contactref')}
elements=[]
for e in b.findall('elements/element'):
 if e.get('package') in ['FRAME','FIDUCIA-MOUNT']:continue
 p=packages[(e.get('library'),e.get('package'))]
 elements.append({**e.attrib,'footprint':{k:[{**x.attrib,**({'net':nets.get((e.get('name'),x.get('name')),'')}if k in ['pad','smd']else{})}for x in p.findall(k)]for k in ['pad','smd','wire','circle','hole']}})
data={'source':{'url':'https://docs.arduino.cc/hardware/mega-2560/','cad':'https://docs.arduino.cc/static/00ab83283ad8f7aae17832d0fe1b1d51/A000067-cad-files.zip','file':source.name,'sha256':hashlib.sha256(source.read_bytes()).hexdigest(),'author':'Arduino','license':'CC BY-SA 4.0; see third-party/arduino-mega2560/License.txt'},'units':'mm','centre':[50.7744,26.6572],'elements':elements,'holes':[x.attrib for x in b.findall('plain/hole')],'outline':[x.attrib for x in b.findall('plain/wire')if x.get('layer')=='20'],'tracks':[x.attrib for x in b.findall('signals/signal/wire')if x.get('layer') in ['1','16']]}
(root/'src/data/locator-mega-board-layout.json').write_text(json.dumps(data,separators=(',',':'))+'\n')
print('Extracted',len(elements),'elements,',sum(len(e['footprint']['pad'])for e in elements),'through-pads,',len(data['holes']),'mounting holes,',len(data['tracks']),'copper segments')
