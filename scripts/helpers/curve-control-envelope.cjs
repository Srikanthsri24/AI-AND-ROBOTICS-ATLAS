// A corresponding pair of Bezier control hulls bounds all affine intermediate
// control positions. Callers must establish that their motion stays between
// those extrema; these authors vary only monotone arch height and straight legs.
function split(points){let row=points.map(p=>p.clone());const a=[row[0]],b=[row.at(-1)];while(row.length>1){row=row.slice(1).map((p,i)=>row[i].clone().lerp(p,.5));a.push(row[0]);b.push(row.at(-1));}return[a,b.reverse()];}
function partition(points,depth){let p=[points];for(let n=0;n<depth;n++)p=p.flatMap(split);return p;}
function box(points){return{lo:[0,1,2].map(k=>Math.min(...points.map(p=>p.getComponent(k)))-.003),hi:[0,1,2].map(k=>Math.max(...points.map(p=>p.getComponent(k)))+.003)};}
function envelope(low,high,depth=8){if(low.curves.length!==high.curves.length)throw Error('Different curve topology');return low.curves.flatMap((c,i)=>{const d=high.curves[i];if(c.points){if(c.points.length!==d.points.length)throw Error('Different control topology');const a=partition(c.points,depth),b=partition(d.points,depth);return a.map((p,n)=>box([...p,...b[n]]));}if(c.isLineCurve3)return[box([c.v1,c.v2,d.v1,d.v2])];throw Error('Only explicit Bezier controls and straight legs are supported');});}
module.exports={envelope};
