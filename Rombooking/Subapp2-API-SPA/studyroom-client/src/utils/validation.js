// Client-side validation. Mirrors the server rules (DTO attributes) so users get feedback
// before submitting. The server validates everything again; these checks are a convenience.

const COURSE_CODE = /^[A-Za-z]{3,5}\d{4}$/;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function length(value, min, max) {
  const n = (value ?? '').trim().length;
  return n >= min && n <= max;
}

export function validateSession(v) {
  const errors = {};
  if (!v.courseCode.trim()) errors.courseCode = 'Enter a course code.';
  else if (!COURSE_CODE.test(v.courseCode.trim())) errors.courseCode = 'Use a course code like ITPE3200.';

  if (!v.subject.trim()) errors.subject = 'Enter the subject.';
  else if (!length(v.subject, 2, 100)) errors.subject = 'The subject must be 2–100 characters.';

  if (!v.topic.trim()) errors.topic = 'Enter what you will work on.';
  else if (!length(v.topic, 2, 150)) errors.topic = 'The topic must be 2–150 characters.';

  if ((v.description ?? '').length > 500) errors.description = 'The description can be at most 500 characters.';

  if (!v.roomId || Number(v.roomId) < 1) errors.roomId = 'Choose a room.';

  const start = new Date(v.startTime);
  const end = new Date(v.endTime);
  if (!v.startTime || Number.isNaN(start.getTime())) errors.startTime = 'Choose a start time.';
  else if (start < new Date()) errors.startTime = 'The start time cannot be in the past.';

  if (!v.endTime || Number.isNaN(end.getTime())) errors.endTime = 'Choose an end time.';
  else if (!errors.startTime && end <= start) errors.endTime = 'The end time must be after the start time.';
  else if (!errors.startTime && (end - start) / 36e5 > 8) errors.endTime = 'A session can last at most 8 hours.';

  const max = Number(v.maxParticipants);
  if (!Number.isInteger(max) || max < 2 || max > 50) errors.maxParticipants = 'Max participants must be between 2 and 50.';

  return errors;
}

export function validateRoom(v) {
  const errors = {};
  if (!v.name.trim()) errors.name = 'Enter the room name.';
  else if (!length(v.name, 2, 50)) errors.name = 'The name must be 2–50 characters.';

  if (!v.building.trim()) errors.building = 'Enter the building.';
  else if (!length(v.building, 2, 100)) errors.building = 'The building must be 2–100 characters.';

  const capacity = Number(v.capacity);
  if (!Number.isInteger(capacity) || capacity < 1 || capacity > 50) errors.capacity = 'Capacity must be between 1 and 50.';
  return errors;
}

export function validateLogin(v) {
  const errors = {};
  if (!v.email.trim()) errors.email = 'Enter your email.';
  else if (!EMAIL.test(v.email.trim())) errors.email = 'Enter a valid email address.';
  if (!v.password) errors.password = 'Enter your password.';
  return errors;
}

export function validateRegister(v) {
  const errors = {};
  if (!v.displayName.trim()) errors.displayName = 'Enter your name.';
  else if (!length(v.displayName, 2, 60)) errors.displayName = 'The name must be 2–60 characters.';
  if ((v.studyProgram ?? '').length > 100) errors.studyProgram = 'The study program can be at most 100 characters.';

  if (!v.email.trim()) errors.email = 'Enter your email.';
  else if (!EMAIL.test(v.email.trim())) errors.email = 'Enter a valid email address.';

  if (!v.password) errors.password = 'Choose a password.';
  else if (v.password.length < 8) errors.password = 'The password must be at least 8 characters.';
  else if (!/\d/.test(v.password)) errors.password = 'The password must contain at least one digit.';

  if (v.confirmPassword !== v.password) errors.confirmPassword = 'The passwords do not match.';
  return errors;
}

export function validateProfile(v) {
  const errors = {};
  if (!v.displayName.trim()) errors.displayName = 'Enter your name.';
  else if (!length(v.displayName, 2, 60)) errors.displayName = 'The name must be 2–60 characters.';
  if ((v.studyProgram ?? '').length > 100) errors.studyProgram = 'The study program can be at most 100 characters.';
  return errors;
}

export function validateMessage(content) {
  if (!content.trim()) return 'Write a message before sending.';
  if (content.length > 1000) return 'A message can be at most 1000 characters.';
  return null;
}

export const hasErrors = (errors) => Object.keys(errors).length > 0;
