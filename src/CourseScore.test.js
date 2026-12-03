import React from 'react';
import {render, screen} from '@testing-library/react';
import CourseScore from './CourseScore';
test('shows the course cutoff rather than either student score',()=>{
 const {container}=render(<CourseScore course={{minAPS:24,displayAPS:29,studentAPS:31}}/>);
 expect(screen.getByText('APS required: 24')).toBeTruthy();
 expect(container.textContent).not.toMatch(/Your|29|31|42/);
});
test('keeps nonstandard course requirements in their actual scoring system',()=>{
 render(<CourseScore course={{minAPS:380,displayAPS:29,studentAPS:390,score_label:'Applicant Score'}}/>);
 expect(screen.getByText('Applicant Score required: 380')).toBeTruthy();
});
test('supports database numeric strings and the alternate field',()=>{
 render(<CourseScore course={{min_aps:'28'}}/>);
 expect(screen.getByText('APS required: 28')).toBeTruthy();
});
test('preserves a zero requirement',()=>{
 render(<CourseScore course={{minAPS:0}}/>);
 expect(screen.getByText('APS required: 0')).toBeTruthy();
});
test.each([{}, {displayAPS:29}, {minAPS:null}, {minAPS:''}, {minAPS:'unknown'}, {minAPS:-1}])('does not substitute a personal score for missing requirements: %j',course=>{
 const {container}=render(<CourseScore course={course}/>);expect(container.textContent).toBe('');
});
