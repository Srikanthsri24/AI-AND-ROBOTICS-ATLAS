"""Execute the actual shipped Python loop with deterministic I2C/GPIO adapters.
This does not replace the loop: all CRC, threshold and Event/CSV decisions run
inside public/project-files/pi_climate_bench.py. No board libraries are needed.
"""
import contextlib,io,json,runpy,sys,types
plan=json.load(sys.stdin)
module=runpy.run_path('public/project-files/pi_climate_bench.py')
clock=0
cycle=0
rows=[]
outputs=[]
button=None
led=None
class Context:
    def __enter__(self):return self
    def __exit__(self,*args):return False
class Button(Context):
    def __init__(self,pin,**kwargs):
        global button
        assert pin==17 and kwargs['pull_up'] and kwargs['bounce_time']==.05
        self.when_pressed=None;button=self
class LED(Context):
    def __init__(self,pin,**kwargs):
        global led
        assert pin==27
        self.value=False;led=self
    def off(self):self.value=False
class Message:
    def __init__(self,kind,address,data):self.kind=kind;self.address=address;self.data=data
    def __bytes__(self):return bytes(self.data)
class Bus(Context):
    def __init__(self,index):assert index==1
    def i2c_rdwr(self,message):
        entry=plan[cycle]
        assert message.address==0x44
        if message.kind=='write':
            assert message.data==[0x24,0x00]
            for _ in range(entry['captures']):button.when_pressed()
            if entry.get('offline') or entry.get('address',0x44)!=0x44:raise OSError('Missing test device')
        else:
            message.data=entry['frame']
def sleep(seconds):
    global clock,cycle
    if seconds==.02:clock+=20
    elif seconds==.5:
        outputs.append({'at':clock,'gpioHigh':bool(led.value)})
        clock+=500;cycle+=1
        if cycle==len(plan):raise KeyboardInterrupt
    else:raise AssertionError(seconds)
def save(path,reading):rows.append({'at':clock,'temperature':reading[0],'humidity':reading[1]})
gpio=types.ModuleType('gpiozero');gpio.Button=Button;gpio.LED=LED
lgpio=types.ModuleType('gpiozero.pins.lgpio');lgpio.LGPIOFactory=lambda:object()
smbus=types.ModuleType('smbus2');smbus.SMBus=Bus;smbus.i2c_msg=types.SimpleNamespace(write=lambda a,b:Message('write',a,b),read=lambda a,n:Message('read',a,[0]*n))
sys.modules.update({'gpiozero':gpio,'gpiozero.pins':types.ModuleType('gpiozero.pins'),'gpiozero.pins.lgpio':lgpio,'smbus2':smbus})
module['run'].__globals__.update({'sleep':sleep,'save_reading':save})
with contextlib.redirect_stdout(io.StringIO()):
    try:module['run'](28,None)
    except KeyboardInterrupt:pass
assert led.value is False and button.when_pressed is None
print(json.dumps({'outputs':outputs,'rows':rows}))
