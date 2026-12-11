#pragma once
#include "R82Control.h"
namespace R82 {
struct RGB { Real c[3]; };
enum Reference : uint8_t { BlackRef, WhiteRef, BlueRef, GreenRef };
struct Calibration { RGB value[4]; bool ready[4]; };
struct Classification { Colour label; Real confidence; RGB corrected; bool hasCorrected; };
inline Calibration calibrationRest() { Calibration c={}; return c; }
inline bool valid(const RGB &v) { for(uint8_t n=0;n<3;n++) if(!isfinite(v.c[n])||v.c[n]<0) return false; return true; }
inline bool spanReady(const RGB &white,const RGB &black) {
  if(!valid(white)||!valid(black))return false;
  for(uint8_t n=0;n<3;n++) if(white.c[n]-black.c[n]<=fmaxf(1e-8f,.05f*fmaxf(white.c[n],black.c[n])))return false;
  return true;
}
inline bool corrected(const Calibration &c,const RGB &raw,RGB &out) {
  if(!c.ready[BlackRef]||!c.ready[WhiteRef]||!valid(raw)||!spanReady(c.value[WhiteRef],c.value[BlackRef]))return false;
  for(uint8_t n=0;n<3;n++)out.c[n]=fmaxf(0,fminf(1.5f,(raw.c[n]-c.value[BlackRef].c[n])/(c.value[WhiteRef].c[n]-c.value[BlackRef].c[n])));
  return valid(out);
}
inline Real mean(const RGB &v) { return (v.c[0]+v.c[1]+v.c[2])/3; }
inline bool chroma(const RGB &v,RGB &out) {
  const Real sum=v.c[0]+v.c[1]+v.c[2];if(sum<=.02f)return false;
  for(uint8_t n=0;n<3;n++)out.c[n]=v.c[n]/sum;return true;
}
inline Real distance(const RGB &a,const RGB &b) {
  Real sum=0;for(uint8_t n=0;n<3;n++){const Real delta=a.c[n]-b.c[n];sum+=delta*delta;}return sqrtf(sum);
}
inline bool capture(Calibration &c,Reference key,const RGB &raw) {
  if(!valid(raw))return false;
  if(key==BlackRef) { c.value[key]=raw;c.ready[key]=true;for(uint8_t n=1;n<4;n++)c.ready[n]=false;return true; }
  if(key==WhiteRef) { if(!c.ready[BlackRef]||!spanReady(raw,c.value[BlackRef]))return false;c.value[key]=raw;c.ready[key]=true;c.ready[BlueRef]=c.ready[GreenRef]=false;return true; }
  if(key!=BlueRef && key!=GreenRef)return false;
  RGB v,p;if(!corrected(c,raw,v)||!chroma(v,p)||mean(v)<.06f)return false;
  const Reference other=key==BlueRef?GreenRef:BlueRef;
  if(c.ready[other]){RGB otherValue,otherChroma;if(corrected(c,c.value[other],otherValue)&&chroma(otherValue,otherChroma)&&distance(p,otherChroma)<.08f)return false;}
  c.value[key]=raw;c.ready[key]=true;return true;
}
inline bool calibrated(const Calibration &c) { return c.ready[0]&&c.ready[1]&&c.ready[2]&&c.ready[3]; }
inline Classification classify(const Calibration &c,const RGB &raw) {
  Classification result={Uncalibrated,0,{{0,0,0}},false};
  result.hasCorrected=corrected(c,raw,result.corrected);
  if(!calibrated(c))return result;
  if(!result.hasCorrected){result.label=Unavailable;return result;}
  RGB p,b,g,blue,green;result.label=Unknown;
  if(!chroma(result.corrected,p)||!corrected(c,c.value[BlueRef],blue)||!corrected(c,c.value[GreenRef],green)||!chroma(blue,b)||!chroma(green,g)||mean(result.corrected)<.06f)return result;
  const Real db=distance(p,b),dg=distance(p,g),best=fminf(db,dg);
  if(best>.12f||fabsf(db-dg)<.035f)return result;
  result.label=db<=dg?Blue:Green;result.confidence=fmaxf(0,1-best/.16f);return result;
}
} // namespace R82
