import React from 'react';
export default function CourseAdmissionNote({ course }) {
  if (!course?.nbt_required && !course?.admission_note) return null;
  return <small className="course-admission-note" style={{display:'block',fontSize:'12px',lineHeight:1.45,fontWeight:400,color:'#64748b',marginTop:'4px'}}>{course.admission_note || 'NBT required · School-mark match; university selection applies.'}</small>;
}
