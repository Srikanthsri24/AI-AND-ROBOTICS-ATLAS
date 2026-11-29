import {caseUsbCenter,type CasePoint} from './printed-case-layout';
import {greenhouseUsbUnoFace,greenhouseUsbPose,greenhouseUsbCurve,greenhouseUsbCableLength} from './greenhouse-usb';
/** Raise the case on its dry mat while retaining the detailed host/cable datums. */
export const printedCaseBenchHeight=20.8;
const target=caseUsbCenter();
export const printedCaseUsbTranslation:CasePoint=[target[0]-greenhouseUsbUnoFace[0],target[1]+printedCaseBenchHeight-greenhouseUsbUnoFace[1],target[2]-greenhouseUsbUnoFace[2]];
export function printedCaseUsbPose(withdrawal:number){const p=greenhouseUsbPose(withdrawal);return {uno:p.uno.map((n,i)=>n+printedCaseUsbTranslation[i]) as CasePoint,host:p.host.map((n,i)=>n+printedCaseUsbTranslation[i]) as CasePoint,length:greenhouseUsbCurve(p.points).getLength(),cutLength:greenhouseUsbCableLength};}
