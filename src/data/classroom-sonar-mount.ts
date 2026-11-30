import{floodSonar}from'./flood-workshop-layout';
/** Authored prepared fixture for the existing photographed sensor mesh, not a drilling drawing. */
const boardZ=-300,boardY=45,boardBack=boardZ-floodSonar.thickness,postFront=boardBack-.9,postBack=postFront-5,washerBack=boardZ+.03,washerFront=washerBack+.2,nutFront=postBack,nutBack=nutFront-1.3;
export const classroomSonarMount={
 boardZ,boardY,boardBack,postFront,postBack,postBottom:6,postTop:60,postWidth:5,
 postBoreRadius:.85,boardBoreRadius:.95,spacerOuter:1.7,spacerInner:.85,
 washerBack,washerFront,washerOuter:1.7,washerInner:.85,
 headBack:washerFront,headFront:washerFront+1.2,headRadius:1.5,
 nutFront,nutBack,nutRadius:1.6,nutBoreRadius:.85,
 shaftBack:nutBack-.27,shaftFront:washerFront,shaftCoreRadius:.74,
 threadRadius:.76,threadTubeRadius:.04,threadPitch:.35,
 holes:floodSonar.holes.map(([x,y],i)=>({i,x,y:boardY+y,corner:(y<0?'Lower ':'Upper ')+(x<0?'left':'right')}))
};
export const classroomSonarFixingParts=classroomSonarMount.holes.flatMap(h=>[
 {id:'class-sonar-spacer-'+h.i,label:h.corner+' sensor spacer',description:'A bored insulating spacer bridges the 0.9 mm gap between the prepared post and the sensor PCB underside.',connection:'The screw passes through its centre; the spacer supports the board without letting its underside rest directly on the post.'},
 {id:'class-sonar-washer-'+h.i,label:h.corner+' sensor washer',description:'A separate annular washer lies on the rendered mounting pad.',connection:'It spreads the head load around the mounting hole. Its centre is open for the screw shaft.'},
 {id:'class-sonar-screw-'+h.i,label:h.corner+' threaded mounting screw',description:'The external hex head, core shaft and helical thread form one prepared mounting screw.',connection:'The shaft passes through washer, PCB, spacer and bored post, then engages the rear nut. This virtual fixture is an assembly reference, not a fabrication specification.'},
 {id:'class-sonar-nut-'+h.i,label:h.corner+' rear mounting nut',description:'An actual bored hex nut meets the rear face of the support post.',connection:'The screw projects slightly beyond it. The nut and front washer hold the prepared sensor stack together.'}
]);
