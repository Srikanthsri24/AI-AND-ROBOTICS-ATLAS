/** Keep chapter/reference navigation inside its owning Project Builder stage.
 * An empty base preserves the standalone inspection fixtures. */
export function motionWorkshopHash(chapter:string,guide:string|null=null,base=''){
 if(base&&(!base.startsWith('/')||/[?#]/.test(base)))throw RangeError('Use a hash route path without a query');
 const query=new URLSearchParams();if(base)query.set('chapter',chapter);if(guide)query.set('guide',guide);
 return '#'+(base||chapter)+(query.size?'?'+query.toString():'');
}
export function parseMotionWorkshopHash(hash:string,base=''){
 const [path,query='']=hash.replace(/^#/,'').split('?'),params=new URLSearchParams(query);
 if(base&&path!==base)return null;
 return{requested:base?params.get('chapter')??'':path,guide:params.get('guide')};
}
