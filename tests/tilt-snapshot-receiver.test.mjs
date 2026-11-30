import{test}from'node:test';import assert from'node:assert/strict';import{execFileSync}from'node:child_process';import{resolve}from'node:path';
test('the unchanged Python receiver saves valid JPEG bytes and rejects damaged, non-JPEG and incomplete serial lines',()=>{const result=JSON.parse(execFileSync('python3',['-c',String.raw`
import importlib.util, pathlib, tempfile, base64, json, hashlib, contextlib, io, sys
spec=importlib.util.spec_from_file_location('receiver',sys.argv[1]);m=importlib.util.module_from_spec(spec);spec.loader.exec_module(m)
image=pathlib.Path(sys.argv[2]).read_bytes()
assert image.startswith(b'\xff\xd8') and image.endswith(b'\xff\xd9') and len(image)<=32768
wire=b'JPEG '+base64.b64encode(image)+b'\n'
class Link:
 def __init__(self): self.lines=iter([b'READY\n',b'TILT 22.5 ARMED\n',wire,b'JPEG ??broken\n',b'JPEG '+base64.b64encode(b'not an image')+b'\n',b'JPEG incomplete',b'ignored tail\n',b'ERROR camera capture\n'])
 def read_until(self,size):
  assert size==44000
  try:return next(self.lines)
  except StopIteration:raise EOFError()
log=io.StringIO()
with tempfile.TemporaryDirectory() as tmp:
 folder=pathlib.Path(tmp)/'snapshots'
 with contextlib.redirect_stdout(log):
  try:m.collect(Link(),folder)
  except EOFError:pass
 files=list(folder.iterdir());saved=files[0].read_bytes() if files else b''
 print(json.dumps({'files':len(files),'same':saved==image,'suffix':files[0].suffix if files else '', 'sha256':hashlib.sha256(saved).hexdigest(),'lineBytes':len(wire),'limit':m.MAX_LINE,'log':log.getvalue()}))
`,resolve('public/project-files/receive_tilt_snapshots.py'),resolve(process.env.ATLAS_TILT_JPEG||'public/images/project-parts/camera-counter-lamp.jpg')],{encoding:'utf8'}));assert.equal(result.files,1);assert.equal(result.same,true);assert.equal(result.suffix,'.jpg');assert.ok(result.lineBytes<result.limit);assert.ok(4*Math.ceil(32768/3)+6<=result.limit);assert.match(result.log,/Skipped a damaged snapshot/);assert.match(result.log,/Skipped an incomplete serial line/);assert.match(result.log,/TILT 22.5 ARMED/);assert.match(result.log,/ERROR camera capture/)});
