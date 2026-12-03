import React from 'react';
export default function CourseScore({ course }) {
  if (!Number.isFinite(course?.displayAPS)) return null;
  return <span className="course-modal-aps" style={{ display: 'block' }}>Your APS: {course.displayAPS} / 42</span>;
}
