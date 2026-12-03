import React from 'react';
export default function CourseScore({ course }) {
  const raw = course?.minAPS ?? course?.min_aps;
  if (raw === null || raw === undefined || raw === '' || typeof raw === 'boolean') return null;
  const required = Number(raw);
  if (!Number.isFinite(required) || required < 0) return null;
  const label = course.score_label || 'APS';
  return <span className="course-modal-aps" style={{ display: 'block' }}>{label} required: {required}</span>;
}
