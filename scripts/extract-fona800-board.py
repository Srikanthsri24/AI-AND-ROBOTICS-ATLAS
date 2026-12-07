"""Reproduce the retained FONA800 board metadata from Adafruit's Eagle source."""
import json,math,pathlib,xml.etree.ElementTree as E
root=pathlib.Path(__file__).resolve().parents[1]
b=E.parse(root/'asset-sources/adafruit-fona800/Adafruit-FONA-800-GSM-Breakout.brd').getroot().find('./drawing/board')
packages={(l.get('name'),p.get('name')):p for l in b.findall('libraries/library') for p in l.findall('packages/package')}
elements=[]
for e in b.findall('elements/element'):
 if e.get('package') in ['ADAFRUIT_5MM','FONA_LOGO']:continue
 p=packages[(e.get('library'),e.get('package'))]
 elements.append({**e.attrib,'footprint':{k:[dict(x.attrib)for x in p.findall(k)]for k in ['pad','smd','wire','circle','hole']}})
data={'source':{'url':'https://github.com/adafruit/Adafruit-FONA-800-GSM-Breakout-PCB','file':'Adafruit-FONA-800-GSM-Breakout.brd','license':'CC BY-SA; see third-party/adafruit-fona800/license.txt','author':'Limor Fried/Ladyada for Adafruit Industries'},'units':'mm','width':31.75,'length':44.45,'elements':elements,'outline':[dict(x.attrib)for x in b.findall('plain/wire')if x.get('layer')=='20'],'tracks':[dict(x.attrib)for x in b.findall('signals/signal/wire')if x.get('layer') in ['1','16']],'header':{s.get('name'):next(x.get('pad')for x in s.findall('contactref')if x.get('element')=='JP1')for s in b.findall('signals/signal')if any(x.get('element')=='JP1'for x in s.findall('contactref'))}}
(root/'src/data/fona800-board-layout.json').write_text(json.dumps(data,separators=(',',':'))+'\n')
