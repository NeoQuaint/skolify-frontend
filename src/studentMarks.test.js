import { toSubjectMarks } from './studentMarks';
test('preserves LO, zero marks and decimal marks in eligibility and checkout payloads',()=>{
 expect(toSubjectMarks([{subject:'English HL',mark:'70'},{subject:'Life Orientation',mark:'50'},{subject:'Mathematics',mark:0},{subject:'History',mark:'69.5'},{subject:'Geography',mark:''},{subject:'',mark:90}])).toEqual([
 {subject_name:'English HL',mark:70},{subject_name:'Life Orientation',mark:50},{subject_name:'Mathematics',mark:0},{subject_name:'History',mark:69.5}]);
});
