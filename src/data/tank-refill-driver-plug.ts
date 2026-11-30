import {refillDriver} from './tank-refill-electronics';
import {tapStemmaChannels,tapStemmaPlugParts,tapStemmaPose} from './tap-stemma-plug';
export const refillDriverPlugOffset=[refillDriver[0]-207,refillDriver[1]-231,refillDriver[2]+66] as const;
export function refillDriverTail(channel:typeof tapStemmaChannels[number]['name'],phase=1):[number,number,number]{const c=tapStemmaChannels.find(c=>c.name===channel);if(!c)throw new RangeError('Unknown refill driver channel');const pose=tapStemmaPose(phase).offset;return[189+refillDriverPlugOffset[0]+pose[0],233.4+refillDriverPlugOffset[1]+pose[1],-66+c.z+refillDriverPlugOffset[2]];}
export const refillDriverPlugParts=tapStemmaPlugParts.map(([id,label,description])=>({id:id.replace(/^tap-/,'refill-'),label,description,connection:'Three separate keyed contacts mate to driver GND, VIN and SIG. Their factory tails are not yet connected to supply or Uno D9. Unplug the housing to inspect the actual metal leaves.'}));
