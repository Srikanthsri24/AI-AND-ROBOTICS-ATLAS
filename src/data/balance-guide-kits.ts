export const balanceGuideKits=[
 {id:'frame',name:'Balance-frame three-tier chassis and tie hardware',label:'Matched balancing-workshop render · three bored shelves, four tie studs, eight hollow spacers and retaining hardware'},
 {id:'motor-mounts',name:'Balance-frame motor collars and M4 anchor stacks',label:'Matched balancing-workshop render · four collar/foot assemblies and their separate washer, bolt and nut stacks, arranged for inspection'},
 {id:'board-mounts',name:'Balance-frame insulated board mounting pack',label:'Matched balancing-workshop render · ten M2 spacer/washer/bolt/nut sets for the Uno, driver and IMU; PCBs are shown separately'},
 {id:'signals',name:'Balance-build sixteen logic and signal jumpers',label:'Matched balancing-workshop render · representative male-to-male and male-to-female leads; the build uses sixteen separately routed jumpers'},
 {id:'power-leads',name:'Balance-build six prepared motor and VM leads',label:'Matched balancing-workshop render · representative motor and VM leads with prepared source joints and female driver ends; six separate leads are required'},
 {id:'pads',name:'Balance-build source strips and distribution pad',label:'Matched balancing-workshop render · four source strips and one separate logic-board adhesive pad, arranged for inspection'},
 {id:'support',name:'Balance-build padded calibration support jig',label:'Matched balancing-workshop render · empty support base, four padded posts and two retracted carriers with retained rail nuts'},
 {id:'imu',name:'Adafruit MPU-6050 IMU',label:'Matched balancing-workshop render · the actual Adafruit STEMMA QT breakout, populated primary header, sensor package and labelled copper pads'},
]as const;
export type BalanceGuideKitId=typeof balanceGuideKits[number]['id'];
export const balanceGuideName=(id:BalanceGuideKitId)=>balanceGuideKits.find(p=>p.id===id)!.name;
export const balanceGuideKitPhotos=Object.fromEntries(balanceGuideKits.map(p=>[p.name,[{path:`./images/project-parts/balance-${p.id}-reference.png`,label:p.label,reference:true}]]));
/** Existing rover/shared indices remain stable; seven balancing packs append. */
export const balanceGuidePartModes:Readonly<Record<number,BalanceGuideKitId>>={6:'imu',19:'frame',20:'motor-mounts',21:'board-mounts',22:'signals',23:'power-leads',24:'pads',25:'support'};
