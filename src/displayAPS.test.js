import {displayAPS,displayAPSPoint} from './displayAPS';
test('uses the requested bands including zero and decimal boundaries',()=>{expect([0,1,29,30,39,40,49,50,59,60,69,70,79,79.9,80,100].map(displayAPSPoint)).toEqual([0,1,1,2,2,3,3,4,4,5,5,6,6,6,7,7]);});
test('same APS may represent different percentage totals',()=>{const names=['English','IsiXhosa HL','Mathematics','History','Geography','Accounting'];expect(displayAPS(names.map(subject=>({subject,mark:60})))).toBe(30);expect(displayAPS(names.map(subject=>({subject,mark:65})))).toBe(30);});
test('LO and extra subjects cannot inflate the six-subject display above42',()=>{expect(displayAPS([...Array.from({length:7},(_,i)=>({subject:'Subject'+i,mark:90})),{subject:'Life Orientation',mark:90}])).toBe(42);});
