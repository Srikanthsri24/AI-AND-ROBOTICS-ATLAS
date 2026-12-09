import{lineCalibrationValid,type LineCalibration}from'./line-workshop-controller';
export const lineCalibrationStorageKey='atlas:directory-77:qtr-md03a-5mm:calibration:v1';
type Store=Pick<Storage,'getItem'|'setItem'|'removeItem'>;
function browserStore():Store|null{try{return typeof window==='undefined'?null:window.localStorage;}catch{return null;}}
export function lineLoadCalibration(store:Store|null=browserStore()):LineCalibration|null{try{const raw=store?.getItem(lineCalibrationStorageKey);if(!raw||raw.length>2048)return null;const value=JSON.parse(raw),calibration:unknown=value.calibration;if(value.version!==1||!lineCalibrationValid(calibration))return null;return{signature:calibration.signature,white:[...calibration.white],black:[...calibration.black]};}catch{return null;}}
export function lineSaveCalibration(value:LineCalibration,store:Store|null=browserStore()){if(!lineCalibrationValid(value)||!store)return false;try{store.setItem(lineCalibrationStorageKey,JSON.stringify({version:1,calibration:{signature:value.signature,white:value.white,black:value.black}}));return true;}catch{return false;}}
export function lineClearCalibration(store:Store|null=browserStore()){if(!store)return false;try{store.removeItem(lineCalibrationStorageKey);return true;}catch{return false;}}
