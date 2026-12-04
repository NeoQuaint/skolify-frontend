import React from 'react';
import {previewAdmissionNote} from './coursePreview';
export default function CourseAdmissionNote({ course }) {
  const note = previewAdmissionNote(course);
  if (!note) return null;
  return <small className="course-admission-note" style={{display:'block',fontSize:'12px',lineHeight:1.45,fontWeight:400,color:'#64748b',marginTop:'4px'}}>{note}</small>;
}
