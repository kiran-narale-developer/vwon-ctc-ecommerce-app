const STUDENT_USERNAME_PATTERN = /^Username([1-9]|[12][0-9]|30)$/;

export const ADMIN_USERNAME = "Admin";
export const GENERIC_AUTH_ERROR = "Either username or password is incorrect";

export function normalizeUsername(username) {
  return typeof username === "string" ? username.trim() : "";
}

export function isStudentUsername(username) {
  return STUDENT_USERNAME_PATTERN.test(normalizeUsername(username));
}

export function isAdminUsername(username) {
  return normalizeUsername(username) === ADMIN_USERNAME;
}

export function isAllowedUsername(username) {
  return isStudentUsername(username) || isAdminUsername(username);
}

export function usernameToEmail(username) {
  const normalized = normalizeUsername(username);

  if (isStudentUsername(normalized)) {
    const accountNumber = normalized.replace("Username", "");
    return `username${accountNumber}@students.vwonctc.training`;
  }

  if (isAdminUsername(normalized)) {
    return "admin@staff.vwonctc.training";
  }

  return null;
}

export function studentUsernames() {
  return Array.from({ length: 30 }, (_, index) => `Username${index + 1}`);
}

export function studentPasswordFor(username) {
  const normalized = normalizeUsername(username);
  if (!isStudentUsername(normalized)) {
    return null;
  }

  return `password${normalized.replace("Username", "")}`;
}
