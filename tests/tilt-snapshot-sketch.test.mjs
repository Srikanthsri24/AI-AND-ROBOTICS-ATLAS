import test from'node:test';import assert from'node:assert/strict';import{createRequire}from'node:module';import{readFileSync,writeFileSync,mkdtempSync,rmSync,mkdirSync}from'node:fs';import{tmpdir}from'node:os';import{join,resolve}from'node:path';import{execFileSync}from'node:child_process';import ts from'typescript';const require=createRequire(import.meta.url);require.extensions['.ts']=(m,f)=>m._compile(ts.transpileModule(readFileSync(f,'utf8'),{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS}}).outputText,f);const r=require('../src/data/tilt-snapshot-runtime.ts');
test('unchanged Arduino sketch agrees with the reference on calibration, filtered tilt, latching, camera errors and initialization faults',()=>{const dir=mkdtempSync(join(tmpdir(),'atlas-tilt-parity-'));try{
 writeFileSync(join(dir,'Wire.h'),`#pragma once
struct WireMock {int index=0;void begin(int,int,int){}void beginTransmission(int){}void write(int){}int endTransmission(bool=true){return imuOkay&&readFault!=1?0:1;}int requestFrom(int,int){index=0;return imuOkay&&readFault!=1?6:0;}int read(){const int16_t axes[]={int16_t(std::lround(std::sin(physical*PI/180)*(readFault==2?0:16384))),0,int16_t(std::lround(std::cos(physical*PI/180)*(readFault==2?0:16384)))};const uint16_t v=uint16_t(axes[index/2]);return index++%2?v&255:v>>8;}}Wire;
`);
 writeFileSync(join(dir,'esp_camera.h'),`#pragma once
constexpr int LEDC_CHANNEL_0=0,LEDC_TIMER_0=0,PIXFORMAT_JPEG=0,FRAMESIZE_QQVGA=0,CAMERA_FB_IN_DRAM=0,CAMERA_GRAB_WHEN_EMPTY=0,ESP_OK=0;
struct camera_config_t {int ledc_channel,ledc_timer,pin_d0,pin_d1,pin_d2,pin_d3,pin_d4,pin_d5,pin_d6,pin_d7,pin_xclk,pin_pclk,pin_vsync,pin_href,pin_sccb_sda,pin_sccb_scl,pin_pwdn,pin_reset,xclk_freq_hz,pixel_format,frame_size,jpeg_quality,fb_count,fb_location,grab_mode;};
struct camera_fb_t {unsigned char*buf;size_t len;};unsigned char pixel[]={255,216,255,217};camera_fb_t frame{pixel,4};int frameGets=0,returns=0;
int esp_camera_init(camera_config_t*c){if(c->pin_xclk!=0||c->pin_sccb_sda!=26||c->pin_sccb_scl!=27||c->fb_count!=1||c->frame_size!=FRAMESIZE_QQVGA)std::abort();return cameraOkay?ESP_OK:-1;}
camera_fb_t*esp_camera_fb_get(){++frameGets;if(frameMode==1&&frameGets%2==0)return nullptr;frame.len=frameMode==2?32769:4;return &frame;}void esp_camera_fb_return(camera_fb_t*){++returns;}
`);
 mkdirSync(join(dir,'mbedtls'));writeFileSync(join(dir,'mbedtls/base64.h'),`#pragma once
int mbedtls_base64_encode(unsigned char*out,size_t cap,size_t*bytes,const unsigned char*,size_t){if(frameMode==3)return -1;if(cap<5)std::abort();out[0]='R';out[1]='E';out[2]='F';out[3]='=';*bytes=4;return 0;}
`);
 const preamble=`#include <cstdint>
#include <cmath>
#include <cstdlib>
#include <cstdio>
#include <cstdarg>
#include <iostream>
#include <iomanip>
#include <string>
using std::abs;
#define PI 3.1415926535897932384626433832795
unsigned long tick=0;double physical=0;bool imuOkay=true,cameraOkay=true;int readFault=0,frameMode=0;
unsigned long millis(){return tick;}void delay(unsigned long n){tick+=n;}
struct SerialMock {std::string line;void begin(int n){if(n!=115200)std::abort();}void print(const char*s){line+=s;}void write(unsigned char*s,size_t n){line.append((char*)s,n);}void println(){std::cout<<"ROW|"<<tick*1000<<"|"<<line<<"\\n";line.clear();}void println(const char*s){print(s);println();}void printf(const char*fmt,...){char out[256];va_list a;va_start(a,fmt);vsnprintf(out,sizeof(out),fmt,a);va_end(a);line+=out;if(!line.empty()&&line.back()=='\\n'){line.pop_back();println();}}}Serial;
`;
 writeFileSync(join(dir,'check.cpp'),preamble+'\n#include '+JSON.stringify(resolve('public/project-files/tilt_snapshot.ino'))+`\nint main(){std::cin>>physical>>imuOkay>>cameraOkay>>readFault;setup();unsigned long at;while(std::cin>>at>>physical>>readFault>>frameMode>>imuOkay){tick=at;loop();}std::cout<<"STATE|"<<ready<<"|"<<armed<<"|"<<std::setprecision(10)<<zeroAngle<<"|"<<filteredAngle<<"|"<<frameGets<<"|"<<returns<<"\\n";}\n`);
 execFileSync('/usr/bin/clang++',['-std=c++17','-I',dir,join(dir,'check.cpp'),'-o',join(dir,'check')],{encoding:'utf8'});
 const block=(angle,count,frame=0,fault=0,imu=1)=>Array.from({length:count},()=>[angle,fault,frame,imu]);
 const cases=[{name:'normal positive and negative captures',initial:[0,1,1,0],points:[...block(0,1),...block(30,12),...block(0,10),...block(-35,12)]},{name:'relative calibration',initial:[7,1,1,0],points:[...block(7,1),...block(26,20),...block(29,20)]},{name:'wraparound',initial:[179,1,1,0],points:[...block(179,1),...block(-179,20)]},...['missing','oversize','encoding'].map((name,i)=>({name,initial:[0,1,1,0],points:[...block(0,1),...block(35,10,i+1),...block(35,10),...block(0,5,0,1),...block(0,12),...block(35,10)]})),{name:'missing IMU at boot',initial:[0,0,1,0],points:block(35,5)},{name:'camera startup error',initial:[0,1,0,0],points:block(35,5)},{name:'invalid calibration gravity',initial:[0,1,1,2],points:block(35,5)},{name:'exact physical threshold stays filtered below, then crosses',initial:[0,1,1,0],points:[...block(0,1),...block(20,45),...block(20.1,20)]}];
 for(const c of cases){const [angle,imu,camera,fault]=c.initial,points=c.points.map((p,i)=>[250+i*100,...p]),input=c.initial.join(' ')+'\n'+points.map(p=>p.join(' ')).join('\n')+'\n';const lines=execFileSync(join(dir,'check'),[],{input,encoding:'utf8'}).trim().split('\n'),stateLine=lines.pop().split('|');let s=r.tiltSnapshotReset(r.tiltSnapshotPower(r.tiltSnapshotInputs(r.tiltSnapshotInitial(),{angleDeg:angle,imuConnected:!!imu,cameraReady:!!camera,readFault:['none','i2c','low-gravity'][fault]}),true));s=r.tiltSnapshotAdvance(s,250);for(const[at,a,f,m,ok]of points){s=r.tiltSnapshotInputs(s,{angleDeg:a,imuConnected:!!ok,readFault:['none','i2c','low-gravity'][f],frameOutcome:['ok','missing','oversize','encoding'][m]});s=r.tiltSnapshotAdvance(s,at-s.clockUs/1000);}
 const expected=[...s.rows.map(row=>({...row,order:row.text==='READY'?0:row.text.startsWith('TILT ')?1:2})),...s.requests.map(q=>({atUs:q.atUs,text:'JPEG REF=',order:2}))].sort((a,b)=>a.atUs-b.atUs||a.order-b.order).map(row=>'ROW|'+row.atUs+'|'+row.text);assert.deepEqual(lines,expected,c.name+' serial output');assert.equal(stateLine[1],String(Number(s.ready)),c.name);assert.equal(stateLine[2],String(Number(s.armed)),c.name);assert.ok(Math.abs(Number(stateLine[3])-s.zeroAngle)<1e-5,c.name+' zero');assert.ok(Math.abs(Number(stateLine[4])-s.filteredAngle)<1e-5,c.name+' filter');assert.equal(Number(stateLine[5]),s.captureAttempts*2,c.name+' discards the queued frame before each fresh request');assert.equal(Number(stateLine[6]),s.captureAttempts*2-(c.name==='missing'?1:0),c.name+' returns all non-null frame buffers');}
 }finally{rmSync(dir,{recursive:true,force:true})}});
