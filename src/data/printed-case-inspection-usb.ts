import {greenhouseUsbEndpoints,greenhouseUsbCurve} from './greenhouse-usb';
import {printedCaseUsbTranslation as shift} from './printed-case-usb';
import {caseToolPoint,type CaseLessonRuntime} from './printed-case-metrology';
import type {CasePoint as P} from './printed-case-layout';
export const caseInspectionCableLength=300;
/** The same two detailed plugs stay on one 300 mm cable throughout inspection. */
export function caseInspectionUsbPose(s:CaseLessonRuntime){
 const tool=s.tools,base=greenhouseUsbEndpoints(s.case.plugWithdrawal,tool.hostWithdrawal),world=(p:readonly number[])=>p.map((n,i)=>n+shift[i]) as P,host=world(base.host),uno=tool.transfer>0?caseToolPoint(tool.transfer,tool.drop):world(base.uno),w=Math.min(1,tool.transfer/.25),blend=w*w*(3-2*w),mix=(a:number,b:number)=>a+(b-a)*blend;
 const route=(h:number):P[]=>{
  const old:P[]=[[uno[0]-24,uno[1],uno[2]],[uno[0]-36,uno[1],uno[2]],[uno[0]-42,34,-135+shift[2]],[-295+shift[0],h,-135+shift[2]],[-295+shift[0],h,-70+shift[2]],[-285+shift[0],h-8,-70+shift[2]],[-285+shift[0],35,-80+shift[2]],[host[0]+36,host[1],host[2]],[host[0]+24,host[1],host[2]]];
  const middle=((uno[0]-24)+(host[0]+24))/2;
  const target:P[]=[old[0],old[1],[uno[0]-42,h,50],[middle,h,50],[middle,h,55],[host[0]+42,h-8,55],[host[0]+42,35,host[2]+10],old[7],old[8]];
  return old.map((p,i)=>p.map((n,k)=>mix(n,target[i][k])) as P);
 };
 let lo=35+20*blend,hi=250;
 if(greenhouseUsbCurve(route(lo)).getLength()>caseInspectionCableLength)throw new RangeError('Inspection cable cannot reach this tool pose');
 for(let i=0;i<28;i++){const h=(lo+hi)/2;if(greenhouseUsbCurve(route(h)).getLength()<caseInspectionCableLength)lo=h;else hi=h;}
 const points=route((lo+hi)/2),local=(p:P)=>p.map((n,i)=>n-shift[i]) as P;
 return {uno:local(uno),host:local(host),points:points.map(local),key:[s.case.plugWithdrawal,tool.hostWithdrawal,tool.transfer,tool.drop].join('/'),length:greenhouseUsbCurve(points).getLength()};
}
