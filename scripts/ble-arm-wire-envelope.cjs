// Conservative continuous seating envelope. For this harness, withdrawing an
// end only shortens its vertical leg. The arch's X/Z control points stay fixed;
// its height increases monotonically with the sum of both withdrawals.
// De Casteljau control hulls at both extreme heights therefore bound every
// intermediate arch, rather than only a finite set of fitted poses.
const h=require('../src/data/ble-arm-logic-harness.ts');
function split(points){let row=points.map(p=>p.clone());const left=[row[0]],right=[row.at(-1)];while(row.length>1){row=row.slice(1).map((p,i)=>row[i].clone().lerp(p,.5));left.push(row[0]);right.push(row.at(-1));}return[left,right.reverse()];}
function partition(points,depth){let list=[points];for(let n=0;n<depth;n++)list=list.flatMap(split);return list;}
function box(points){return{lo:[0,1,2].map(k=>Math.min(...points.map(p=>p.getComponent(k)))-.002),hi:[0,1,2].map(k=>Math.max(...points.map(p=>p.getComponent(k)))+.002)};}
function envelope(index,profile,depth=7){const low=h.bleArmLogicCurveForProfile(index,[0,0],profile),high=h.bleArmLogicCurveForProfile(index,[12,12],profile),a=partition(low.curves[1].points,depth),b=partition(high.curves[1].points.map((p,i)=>p.clone().add({x:0,y:i&&i<5?.001:0,z:0})),depth);return[box([low.curves[0].v1,low.curves[0].v2]),...a.map((p,i)=>box([...p,...b[i]])),box([low.curves[2].v1,low.curves[2].v2])];}
function overlaps(a,b,gap=1.15,limit=Infinity){let hits=0;const square=gap*gap;for(const p of a)for(const q of b){let distance=0;for(let k=0;k<3;k++){const d=Math.max(0,p.lo[k]-q.hi[k],q.lo[k]-p.hi[k]);distance+=d*d;if(distance>=square)break;}if(distance<square&&++hits>=limit)return hits;}return hits;}
module.exports={envelope,overlaps};
