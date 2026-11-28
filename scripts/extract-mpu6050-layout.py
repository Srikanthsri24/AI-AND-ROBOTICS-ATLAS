"""Pinned Adafruit Eagle board -> attributed educational 3D layout (mm)."""
import json, urllib.request, xml.etree.ElementTree as E
from pathlib import Path
REV='7158d89fb3f02c66a11a58ae016f29490d770d93'
BASE=f'https://raw.githubusercontent.com/adafruit/Adafruit-MPU6050-PCB/{REV}/'
raw=urllib.request.urlopen(BASE+'Adafruit%20MPU6050.brd').read()
board=E.fromstring(raw).find('./drawing/board')
net={(c.get('element'),c.get('pad')):s.get('name') for s in board.find('signals') for c in s.findall('contactref')}
packages={p.get('name'):p for p in board.findall('./libraries/library/packages/package')}
elements=[]
for e in board.find('elements'):
    pads=[dict(p.attrib,kind=p.tag,net=net.get((e.get('name'),p.get('name')))) for p in packages[e.get('package')] if p.tag in ['pad','smd']]
    elements.append(dict(e.attrib,pads=pads))
data={'source':'https://github.com/adafruit/Adafruit-MPU6050-PCB','revision':REV,'license':'CC BY-SA 3.0','licenseURI':'https://creativecommons.org/licenses/by-sa/3.0/','attribution':'Adafruit Industries. Adapted into an educational 3D PCB model by Atlas; PCB coordinates and copper routes follow the pinned Eagle board. Component heights and connector bodies are illustrative package envelopes.','dimensions':[25.4,17.78],'outline':[e.attrib for e in board.find('plain') if e.tag=='wire' and e.get('layer')=='20'],'elements':elements,'tracks':[dict(e.attrib,net=s.get('name')) for s in board.find('signals') for e in s.findall('wire') if e.get('layer') in ['1','16']],'silkscreenText':[dict(e.attrib,text=e.text or '') for e in board.find('plain') if e.tag=='text' and e.get('layer')=='21'],'silkscreenPolygons':[[v.attrib for v in e] for e in board.find('plain') if e.tag=='polygon' and e.get('layer')=='21']}
Path('src/data/mpu6050-board-layout.json').write_text(json.dumps(data,separators=(',',':'))+'\n')
folder=Path('public/third-party/adafruit-mpu6050');folder.mkdir(parents=True,exist_ok=True)
for name in ['license.txt','README.md']: (folder/name).write_bytes(urllib.request.urlopen(BASE+name).read())
(folder/'DERIVATION.txt').write_text(f'Source: {data["source"]}\nRevision: {REV}\nLicense: {data["license"]} ({data["licenseURI"]})\n\nPCB pad, mounting-hole and copper coordinates adapted from Adafruit MPU6050.brd. Component bodies and heights are simplified educational package envelopes. Header population is an Atlas assembly choice, not a claim that loose boards ship with soldered headers. JSON layout and Mpu6050Board.tsx adaptation are distributed under CC BY-SA 3.0.\n')
print(len(elements),'elements,',len(data['tracks']),'tracks; pinned layout and attribution written')
