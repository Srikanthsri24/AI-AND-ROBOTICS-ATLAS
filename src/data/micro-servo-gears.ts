/** Authored teaching gearbox, not manufacturer CAD or a measured gear ratio. */
export const microServoGearStages=[
 {id:'motor-pinion',x:8.5,z:26.2,radius:1,teeth:8,ratio:13.5,phase:0,label:'Motor pinion',description:'The eight-tooth motor pinion drives the eighteen-tooth first reducer. In this authored train it makes13.5 turns per output turn.'},
 {id:'first-reducer',x:5.25,z:26.2,radius:2.25,teeth:18,ratio:-6,phase:Math.PI/18,label:'First reduction gear',description:'This eighteen-tooth gear receives motor motion. It shares an axle with the six-tooth compound pinion, reducing speed before the second stage.'},
 {id:'compound-pinion',x:5.25,z:29,radius:.75,teeth:6,ratio:-6,phase:0,label:'Compound pinion',description:'The six-tooth coaxial pinion follows the first reducer and drives the thirty-six-tooth output gear.'},
 {id:'output-gear',x:0,z:29,radius:4.5,teeth:36,ratio:1,phase:Math.PI/36,label:'Output gear and shaft',description:'This thirty-six-tooth gear turns the output shaft and two-stop rocker. The sealed servo electronics use position feedback to follow the command.'},
]as const;
