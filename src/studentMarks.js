// Preserve LO for programme subject requirements; each institution calculates its own APS.
export function toSubjectMarks(subjects = []) {
  return (Array.isArray(subjects) ? subjects : []).filter(s => s.subject && s.mark !== '' && s.mark != null && Number.isFinite(Number(s.mark)))
    .map(s => ({ subject_name: s.subject, mark: Number(s.mark) }));
}
