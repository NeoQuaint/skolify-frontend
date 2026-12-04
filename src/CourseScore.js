import React from 'react';
import {courseAPSDisplay} from './coursePreview';
export default function CourseScore({ course }) {
  const score = courseAPSDisplay(course);
  if (!score) return null;
  return <span className="course-modal-aps" style={{ display: 'block' }} title={score.approximate ? 'Approximate APS guide. Course matching checks your full subject marks.' : undefined}>{score.approximate ? 'APS guide: ~' : 'APS required: '}{score.value}</span>;
}
