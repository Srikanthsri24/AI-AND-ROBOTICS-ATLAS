import{useEffect,useState}from'react';
import{lineSaveStage,type LineStage}from'../data/line-stage-progress';
export type LineProgressCallback=(stage:LineStage,completed:number,total:number)=>void;
export function useLineStageMemory(stage:LineStage,total:number,completed:number,enabled:boolean,onProgress?:LineProgressCallback){const[message,setMessage]=useState('Completed fittings are saved on this browser.');useEffect(()=>{if(enabled)setMessage(lineSaveStage(stage,total,completed)?'Completed fittings are saved on this browser.':'Browser storage is unavailable. Keep this page open to retain progress.');onProgress?.(stage,completed,total);},[stage,total,completed,enabled,onProgress]);return message;}
