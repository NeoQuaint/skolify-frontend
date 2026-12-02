import { fetchQualifiedInstitutions, invalidSelections } from './courseMatches';
import authFetch from './authFetch';
jest.mock('./authFetch',()=>jest.fn());
beforeEach(()=>jest.clearAllMocks());
test('course-name lookup sends the student marks to the backend',async()=>{
  authFetch.mockResolvedValue({ok:true,json:async()=>({status:'success',institutions:[]})});
  const subjects=[{subject_name:'Mathematics',mark:50}];
  await fetchQualifiedInstitutions(['Accounting'],subjects);
  expect(JSON.parse(authFetch.mock.calls[0][1].body)).toEqual({course_names:['Accounting'],subjects});
});
test('missing marks or failed verification never falls back to unfiltered courses',async()=>{
  await expect(fetchQualifiedInstitutions(['Accounting'],[])).rejects.toThrow('marks');
  expect(authFetch).not.toHaveBeenCalled();
  authFetch.mockResolvedValue({ok:false,json:async()=>({error:'Unavailable'})});
  await expect(fetchQualifiedInstitutions(['Accounting'],[{subject_name:'Mathematics',mark:50}])).rejects.toThrow('Unavailable');
});
test('qualifying at one university does not validate the same course at another',()=>{
  const institutions=[{name:'A',courses:[{name:'Accounting'}]},{name:'B',courses:[]}];
  expect(invalidSelections({A:['Accounting'],B:['Accounting']},institutions,name=>name)).toEqual([{code:'B',name:'Accounting'}]);
});
test('a saved course removed by updated requirements is identified before checkout',()=>{
  expect(invalidSelections({UJ:['Afrikaans Teaching','Logistics']},[{name:'UJ',courses:[{name:'Logistics'}]}],name=>name)).toEqual([{code:'UJ',name:'Afrikaans Teaching'}]);
});
