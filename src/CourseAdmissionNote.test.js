import React from 'react';
import {render} from '@testing-library/react';
import CourseAdmissionNote from './CourseAdmissionNote';
test('keeps NBT subtle without naming the institution or raw scoring system',()=>{const {container}=render(<CourseAdmissionNote course={{nbt_required:true,admission_note:'NBT required · UCT FPS 450; UCT selection applies.'}}/>);expect(container.textContent).toBe('NBT required · Additional selection applies');expect(container.innerHTML).not.toMatch(/UCT|FPS|450/);expect(container.querySelector('input,button,select')).toBeNull();});
test.each(['TUT','UFS','UP','UWC','Mandela','NWU','University of Cape Town'])('does not disclose %s in admission notes',name=>{const {container}=render(<CourseAdmissionNote course={{admission_note:'School-mark match · '+name+' selection and available places apply.'}}/>);expect(container.textContent).toBe('Additional selection applies');expect(container.innerHTML).not.toContain(name);});
test('keeps portfolio and audition requirements generic',()=>{const {container}=render(<CourseAdmissionNote course={{admission_note:'UP portfolio and audition required'}}/>);expect(container.textContent).toBe('Portfolio required · Audition required');});
test('does not invent a selection note',()=>{const {container}=render(<CourseAdmissionNote course={{name:'Other course'}}/>);expect(container.textContent).toBe('');});
