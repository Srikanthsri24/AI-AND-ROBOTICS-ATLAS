import{Curve,Vector3,type CurvePath}from'three';
/** Concentrate retained tube rings at the small terminal bends. Uniform
 * arc-length sampling of a metre-long lead otherwise cuts across those bends.
 * Fixed ring count also preserves buffer ownership during contact withdrawal. */
export class Recycling82RetainedCurve extends Curve<Vector3>{
 readonly samples=600;private readonly ends:number[]=[];
 constructor(private readonly source:CurvePath<Vector3>){super();const weights=source.curves.map(c=>c.type==='LineCurve3'?Math.max(1,c.getLength()/40):6),total=weights.reduce((a,b)=>a+b,0),available=this.samples-weights.length,counts=weights.map(w=>1+Math.floor(available*w/total));for(let left=this.samples-counts.reduce((a,b)=>a+b,0),i=0;left>0;left--,i++)counts[i%counts.length]++;let cursor=0;for(const n of counts){cursor+=n;this.ends.push(cursor/this.samples);}}
 private segment(t:number){const clamped=Math.max(0,Math.min(1,t));let i=this.ends.findIndex(end=>clamped<=end+1e-12);if(i<0)i=this.ends.length-1;const start=i?this.ends[i-1]:0;return{curve:this.source.curves[i],u:Math.max(0,Math.min(1,(clamped-start)/(this.ends[i]-start)))};}
 getPoint(t:number,target=new Vector3()){const s=this.segment(t);return s.curve.getPoint(s.u,target);}
 getPointAt(t:number,target=new Vector3()){return this.getPoint(t,target);}
 getTangent(t:number,target=new Vector3()){const s=this.segment(t);return s.curve.getTangent(s.u,target);}
 getTangentAt(t:number,target=new Vector3()){return this.getTangent(t,target);}
}
