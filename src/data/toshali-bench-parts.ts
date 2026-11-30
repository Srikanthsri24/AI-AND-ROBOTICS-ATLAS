import exhibit from'./toshali-exhibit.json';
export const toshaliBenchParts=[
 {id:'tb-desk',label:'Exhibit table and braced legs',description:'A prepared timber top with four metal legs supports the visitor station.',connection:'The table is an authored classroom layout, not an official Toshali installation.'},
 {id:'tb-base',label:'All-in-one computer base',description:'The open shell supports the computer upright and leaves a real opening for the keyboard connector.',connection:'The reference computer is prepared. No external power supply or actual USB access is simulated.'},
 {id:'tb-stand',label:'Display support and tilt pivot',description:'A rigid upright and metal pivot hold the prepared display above the keyboard.',connection:'The preassembled support moves with the terminal when you fit it to the table.'},
 {id:'tb-display',label:'Visitor display and bezel',description:'Shows the completed request, ranked word-overlap scores and the selected craft photograph.',connection:'The same local matcher used by Finished demo supplies these results. Scores are not probabilities.'},
 {id:'tb-keys',label:'Keyboard keys and space bar',description:'The prepared keyboard represents the visitor input device.',connection:'Type in the nearby phrase field. Clicking this model inspects the keys; it does not type a phrase.'},
 {id:'tb-keyboard',label:'Keyboard enclosure and feet',description:'A low-profile enclosure supports individually modelled keys.',connection:'Fit this keyboard and then seat its prepared lead at the computer base.'},
 {id:'tb-lead',label:'Keyboard cable and USB plug',description:'A prepared flexible lead links the keyboard to the all-in-one computer.',connection:'Connector insertion is a classroom reference. It does not connect to your real keyboard or USB hardware.'},
 {id:'tb-port',label:'Computer keyboard socket',description:'A hollow socket at the front of the computer base receives the keyboard plug.',connection:'The connector must be seated before this workshop accepts visitor trials.'},
 {id:'tb-flow',label:'Printed word-matching workflow',description:'Normalize words, compare examples, then check the cutoff and lead.',connection:'The moving light is a slowed software-flow annotation, not electricity or a physical packet.'},
 ...exhibit.crafts.flatMap(c=>[
  {id:'tb-'+c.id+'-stand',label:c.title+' · display stand',description:'A prepared photo frame and metal foot present this craft reference.',connection:'Mount the reference display before running the visitor trial. The physical stand is not an input sensor.'},
  {id:'tb-'+c.id+'-photo',label:c.title+' · actual craft photograph',description:c.description,connection:'A matching craft ID selects this same photograph on the visitor screen. Photo: '+c.author+' · '+c.license+'.'},
  {id:'tb-'+c.id+'-examples',label:c.title+' · example phrases',description:c.examples.join(' · '),connection:'The matcher compares the request with every example and keeps this craft’s strongest word-overlap score.'},
 ]),
];
