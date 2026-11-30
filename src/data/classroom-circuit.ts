export type ClassPoint=[number,number,number];
export type ClassBench='switch'|'range';
export const classBreadboardAt:Record<ClassBench,ClassPoint>={switch:[50,0,0],range:[-65,0,-175]};
export const classRails=[{key:'front-positive',z:20,color:'#b96d7d'},{key:'front-ground',z:24,color:'#6689b7'},{key:'rear-positive',z:-20,color:'#b96d7d'},{key:'rear-ground',z:-24,color:'#6689b7'}]as const;
export function classHole(column:number,bank:-1|1,row:number):ClassPoint{
 if(!Number.isInteger(column)||column<0||column>=30||![-1,1].includes(bank)||!Number.isInteger(row)||row<0||row>4)throw new RangeError('Unknown classroom breadboard hole');
 return[(column-14.5)*2.54,10,bank<0?-3.81-(4-row)*2.54:3.81+row*2.54];
}
export function classHoleName(column:number,bank:-1|1,row:number){classHole(column,bank,row);return(bank<0?'ABCDE':'FGHIJ')[row]+(column+1);}
export function classContact(bench:ClassBench,hole:string):ClassPoint{
 const m=/^([A-J])(\d+)$/.exec(hole);if(!m)throw new RangeError('Unknown classroom contact');
 const i='ABCDEFGHIJ'.indexOf(m[1]),p=classHole(+m[2]-1,i<5?-1:1,i%5),at=classBreadboardAt[bench];return p.map((v,n)=>v+at[n])as ClassPoint;
}
export function classRailPoint(bench:ClassBench,key:string,slot:number):ClassPoint{
 const rail=classRails.find(r=>r.key===key);if(!rail||!Number.isInteger(slot)||slot<0||slot>=25)throw new RangeError('Unknown classroom rail contact');
 const at=classBreadboardAt[bench];return[at[0]-35.56+(slot+Math.floor(slot/5))*2.54,10,at[2]+rail.z];
}
export const classTieNet=(hole:string)=>{const m=/^([A-J])(\d+)$/.exec(hole);if(!m||+m[2]<1||+m[2]>30)throw new RangeError('Unknown classroom net');return(m[1]<='E'?'upper:':'lower:')+m[2];};
export const classSwitchTies=[
 {column:10,bank:-1 as const,label:'A–E11 · D9 to resistor',connection:'D9 enters B11. The resistor lead enters A11; the five holes share one strip.'},
 {column:14,bank:-1 as const,label:'A–E15 · resistor to LED anode',connection:'The other resistor lead enters A15. The LED anode enters E15.'},
 {column:15,bank:-1 as const,label:'A–E16 · LED cathode return',connection:'The LED cathode enters E16. B16 returns this strip to the front GND bus.'},
 {column:23,bank:-1 as const,label:'A–E24 · D2 input',connection:'D2 enters B24. The switch’s signal leg enters E24.'},
 {column:25,bank:-1 as const,label:'A–E26 · second signal leg',connection:'The switch internally joins E26 to E24. Separate breadboard columns are not joined by the board.'},
 {column:23,bank:1 as const,label:'F–J24 · switch return',connection:'The opposite switch leg enters F24. J24 returns it to the front GND bus.'},
 {column:25,bank:1 as const,label:'F–J26 · second return leg',connection:'The switch internally joins F26 to F24. Pressing bridges the two opposite contact pairs.'}
];
export const classRangeNets=[
 {id:'vcc',column:4,uno:'5V',sensor:'VCC',color:'#cf6375'},
 {id:'trigger',column:10,uno:'D5',sensor:'TRIG',color:'#d9b05a'},
 {id:'echo',column:16,uno:'D6',sensor:'ECHO',color:'#6398c7'},
 {id:'ground',column:22,uno:'GND-D',sensor:'GND',color:'#364356'}
]as const;
export const classRangeTies=classRangeNets.map(p=>({column:p.column,bank:-1 as const,label:'A–E'+(p.column+1)+' · '+p.sensor,connection:'Uno '+p.uno+' enters B'+(p.column+1)+'. The sensor '+p.sensor+' lead enters D'+(p.column+1)+'. These two different holes share one five-contact strip; other columns remain separate.'}));
export const classBoardTieId=(bench:ClassBench,column:number,bank:-1|1)=>'class-'+bench+'-bb-tie-'+(bank<0?'upper':'lower')+'-'+(column+1);
export const classBoardParts=(['switch','range']as const).flatMap(bench=>[
 {id:'class-'+bench+'-bb-shell',label:(bench==='switch'?'Switch':'Range')+' breadboard shell and real openings',description:'A 400-contact board has 30 columns, two separate five-contact banks and four independent 25-contact rails.',connection:'The centre trench separates A–E from F–J. Colour markings alone do not supply voltage or connect the rails.'},
 ...(bench==='switch'?classSwitchTies:classRangeTies).map(t=>({id:classBoardTieId(bench,t.column,t.bank),label:t.label,description:'Exactly five holes share this actual metal contact strip beneath the plastic.',connection:t.connection})),
 {id:'class-'+bench+'-bb-unused',label:(bench==='switch'?'Switch':'Range')+' unused independent strips',description:'These unconnected metal strips are grouped for inspection, but each is electrically separate from its neighbours.',connection:'Putting a lead into another numbered column changes its connection; the board does not join all displayed strips together.'},
 ...classRails.map(r=>({id:'class-'+bench+'-bb-rail-'+r.key,label:(bench==='switch'?'Switch':'Range')+' '+r.key+' bus',description:'One continuous metal bus joins its own 25 sockets, including the printed grouping gaps.',connection:bench==='switch'&&r.key==='front-ground'?'The Uno GND, LED cathode jumper and switch return share this bus.':'Unused in this reference circuit. The range station uses four separate main strips instead of common supply rails.'}))
]);
/** Reference connectivity excludes the LED/resistor as wires so their series placement remains explicit. */
export function classSwitchEdges(pressed:boolean):[string,string][]{
 const edges:[string,string][]=[['D9','upper:11'],['D2','upper:24'],['upper:24','upper:26'],['lower:24','lower:26'],['lower:24','GND'],['upper:16','GND']];
 if(pressed)edges.push(['upper:24','lower:24']);return edges;
}
export const classSwitchSeries={resistor:['upper:11','upper:15'],led:['upper:15','upper:16']}as const;
