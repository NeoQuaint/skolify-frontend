// Presentation only: admission decisions remain on the server.
export function courseAPSDisplay(course) {
  const raw = course?.minAPS ?? course?.min_aps;
  if (raw == null || raw === '' || typeof raw === 'boolean') return null;
  const score = Number(raw);
  if (!Number.isFinite(score) || score < 0) return null;
  const max = Number(course.score_max);
  if (Number.isFinite(max) && max > 0 && max !== 42) {
    if (score > max) return null;
    // Normalised comparison guide, not an equivalent admission cutoff.
    return { value: Math.ceil(score * 42 / max), approximate: true };
  }
  // Old saved previews can lack metadata. Never call 380 "APS".
  if (score > 42) return null;
  return { value: score, approximate: false };
}

const institutions = [
  'University of the Witwatersrand', 'University of Cape Town', 'University of the Free State',
  'University of Johannesburg', 'Tshwane University of Technology', 'University of Limpopo',
  'Walter Sisulu University', 'University of South Africa', 'University of the Western Cape',
  'North-West University', 'North West University', 'University of Pretoria',
  'Sol Plaatje University', 'Nelson Mandela University', 'Nelson Mandela Metropolitan University'
];
const abbreviations = ['UCT', 'UFS', 'UJ', 'TUT', 'UL', 'WSU', 'UNISA', 'UWC', 'NWU', 'UP', 'SPU', 'NMU', 'NMMU', 'Wits', 'Mandela', 'TuksSport', 'Tuks'];
const campuses = ['QwaQwa', 'Bloemfontein', 'South Campus', 'George Campus', 'Missionvale', 'Gqeberha', 'Port Elizabeth', 'Summerstrand', 'Hatfield', 'Mamelodi', 'Groenkloof', 'Prinshof', 'Onderstepoort', 'Potchefstroom', 'Mahikeng', 'Vanderbijlpark', 'Pretoria Campus', 'Soshanguve North', 'Soshanguve South', 'Soshanguve', 'Mbombela', 'eMalahleni', 'Polokwane', 'Arcadia'];
const escape = value => [...value].map(c => /[a-zA-Z0-9 -]/.test(c) ? c : String.fromCharCode(92) + c).join('');

export function previewCourseText(value, course = {}) {
  if (typeof value !== 'string') return '';
  let text = value
    .replace(/(?:https?:\/\/|www\.)[^\s)]+/gi, '')
    .replace(/\b[^\s@]+@[^\s@]+\.[^\s@]+/g, '')
    .replace(/\b(?:[a-z0-9-]+\.)+(?:ac\.za|co\.za|org|com)(?:\/[^\s]*)?/gi, '');
  // Audit annotations are internal, not preview copy.
  text = text.split(/\n\s*\n/).filter(p => !/(?:20\d{2}.*prospectus|prospectus.*20\d{2}|source verification|catalogue entry|duplicate of)/i.test(p)).join('\n\n');
  text = text.split(/(?<=[.!?])\s+|[\r\n]+/).filter(p => !/(?:applicant score|admission point score|faculty point score|\b(?:APS|FPS|MPS)\b.*\d|\bAP\b.*\d)/i.test(p)).join(' ');
  for (const name of [...institutions, course.institution_name].filter(Boolean).sort((a, b) => b.length - a.length)) {
    text = text.replace(new RegExp(escape(name), 'gi'), 'the university');
  }
  for (const name of abbreviations) text = text.replace(new RegExp('\\b' + escape(name) + '\\b', 'g'), 'the university');
  for (const name of [...campuses, course.campus].filter(Boolean).sort((a, b) => b.length - a.length)) {
    text = text.replace(new RegExp(escape(name), 'gi'), 'the campus');
  }
  return text.replace(/the university\s*\(the university\)/g, 'the university').replace(/\bthe the university\b/gi, 'the university').replace(/the campus\s*\(formerly, the campus\)/gi, 'the campus').replace(/the campus Campus/gi, 'the campus').replace(/\s+/g, ' ').trim();
}

export function previewAdmissionNote(course = {}) {
  const source = String(course.admission_note || '');
  const notes = [];
  if (course.nbt_required || /NBT required/i.test(source)) notes.push('NBT required');
  if (/portfolio/i.test(source)) notes.push('Portfolio required');
  if (/audition/i.test(source)) notes.push('Audition required');
  if (/interview/i.test(source)) notes.push('Interview may apply');
  if (/selection|assessment/i.test(source)) notes.push('Additional selection applies');
  return notes.join(' · ');
}
