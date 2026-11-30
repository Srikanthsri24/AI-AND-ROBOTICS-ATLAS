"""Read GPIO reference centres from Raspberry Pi's vendored mechanical PDF.
Needs PyMuPDF (pip install pymupdf). These are approximate reference datums,
not production CAD. Nominal dimensions come from the printed callouts.
"""
from pathlib import Path
import hashlib,json,fitz
root=Path(__file__).resolve().parents[2]
source=root/'asset-sources/pi-climate/raspberry-pi-5-mechanical-drawing.pdf'
page=fitz.open(source)[0]
drawing=next(d for d in page.get_drawings() if len(d['items'])>2000 and 130<d['rect'].y0<140)
items=drawing['items'];loops=[];current=[]
for item in items:
 assert item[0]=='l'
 a,b=item[1:]
 if current and (abs(current[-1].x-a.x)>1e-3 or abs(current[-1].y-a.y)>1e-3):loops.append(current);current=[]
 if not current:current=[a]
 current.append(b)
if current:loops.append(current)
centres=[]
for points in loops:
 xs=[p.x for p in points];ys=[p.y for p in points]
 x0,x1,y0,y1=min(xs),max(xs),min(ys),max(ys)
 if len(points)>=12 and 2.6<x1-x0<3.1 and 2.6<y1-y0<3.1 and 150<x0<310 and 138<y0<152:centres.append(((x0+x1)/2,(y0+y1)/2))
assert len(centres)==39 # the remaining contact is the square pin-1 mark
columns=sorted({round(x,3) for x,y in centres});rows=sorted({round(y,3) for x,y in centres})
assert len(columns)==20 and len(rows)==2
scale=72/25.4
assert all(abs((b-a)/scale-2.54)<.001 for a,b in zip(columns,columns[1:]))
assert abs((rows[1]-rows[0])/scale-2.54)<.001
edge=next((a,b) for kind,a,b in items if abs(a.y-b.y)<1e-6 and 130<a.y<140 and abs(a.x-b.x)>200)
origin=(min(edge[0].x,edge[1].x)-3*scale,edge[0].y)
pins=[{'pin':i+1,'x':round((columns[i//2]-origin[0])/scale,5),'y':round((rows[1 if i%2==0 else 0]-origin[1])/scale,5)} for i in range(40)]
assert abs(pins[0]['x']-8.36)<.01 and abs(pins[0]['y']-4.78)<.01
cooler=root/'asset-sources/pi-climate/raspberry-pi-active-cooler-mechanical-drawing.pdf'
data={'source':{'boardUrl':'https://datasheets.raspberrypi.com/rpi5/raspberry-pi-5-mechanical-drawing.pdf','boardSha256':hashlib.sha256(source.read_bytes()).hexdigest(),'coolerUrl':'https://datasheets.raspberrypi.com/cooling/raspberry-pi-active-cooler-mechanical-drawing.pdf','coolerSha256':hashlib.sha256(cooler.read_bytes()).hexdigest(),'limitations':'Approximate, reference-only drawings. Not all components are represented. Model heights/finishes and non-dimensioned component bodies are visual estimates; not manufacturing data.'},'units':'mm','nominal':{'length':85,'width':56,'mountPitchX':58,'mountPitchY':49,'mountDiameter':2.7,'clipDiameter':3,'gpioPitch':2.54,'coolerLength':63.5,'coolerWidth':42.5,'coolerOverallHeight':13.7},'gpioReferenceCentres':pins}
(root/'src/data/pi-climate-pi-reference.json').write_text(json.dumps(data,indent=2)+'\n')
print('40 GPIO datums read from manufacturer reference drawing; first physical pin',pins[0])
