import React from 'react';
import {render,screen} from '@testing-library/react';
import CourseScore from './CourseScore';
test('shows the course APS rather than a student score',()=>{const {container}=render(<CourseScore course={{minAPS:24,displayAPS:29,studentAPS:31}}/>);expect(screen.getByText('APS required: 24')).toBeTruthy();expect(container.textContent).not.toMatch(/Your|29|31|42/);});
test.each([
 ['Applicant Score',380,600,27],
 ['UCT FPS',660,800,35],
 ['UCT school APS',450,600,32],
 ['UWC points',40,65,26],
 ['UFS AP',30,49,26]
])('never exposes %s or its internal score', (score_label,minAPS,score_max,expected)=>{
 const {container}=render(<CourseScore course={{minAPS,score_label,score_max,displayAPS:29,studentAPS:390}}/>);
 expect(screen.getByText('APS guide: ~'+expected)).toBeTruthy();
 expect(container.textContent).not.toContain(score_label);
 expect(container.textContent).not.toContain(String(minAPS));
 expect(container.querySelector('[title]').title).toContain('Approximate APS guide');
});
test('accepts numeric strings and alternate field',()=>{render(<CourseScore course={{min_aps:'28'}}/>);expect(screen.getByText('APS required: 28')).toBeTruthy();});
test('preserves zero',()=>{render(<CourseScore course={{minAPS:0}}/>);expect(screen.getByText('APS required: 0')).toBeTruthy();});
test.each([{}, {displayAPS:29}, {minAPS:null}, {minAPS:''}, {minAPS:'unknown'}, {minAPS:-1}, {minAPS:380}, {minAPS:801,score_max:800}])('never invents an APS or exposes an unconvertible raw score: %j',course=>{const {container}=render(<CourseScore course={course}/>);expect(container.textContent).toBe('');});
