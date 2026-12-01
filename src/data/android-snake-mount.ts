/** Authored mounting interfaces, millimetres; shared by meshes and clearance checks. */
export const snakeMount = {
 plate:{left:17,right:51,front:-11,back:11,bottom:16,top:17.8},
 caseOpening:{left:22,right:46,front:-6.5,back:6.5},
 servoHoles:[20,48] as const,
 cardHoles:[[20,-9],[20,9],[39,-9],[39,9]] as const,
 boreRadius:1.05,shaftRadius:.8,headRadius:1.9,headThickness:1.4,
 servoTab:{left:18,right:50,front:-6,back:6,bottom:17.8,top:19.8},
 servoHeadY:20.5,cardHeadY:18.5,
 horn:{bottom:38,shoulder:38.6,top:40,shaftTop:38.4,outerRadius:4,shaftRadius:3.2,socketRadius:3.25,boreRadius:1.05,headY:40.7},
} as const;
export const snakeScrewShaftSpan = (headY:number,length:number):readonly[number,number] => [headY-snakeMount.headThickness/2-length,headY-snakeMount.headThickness/2];
