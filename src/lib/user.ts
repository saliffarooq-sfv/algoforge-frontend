const USER_ID_KEY = 'algoforge_user_id';
const DEFAULT_USER_ID = 'demo-user-1';

export function getUserId(): string {
  try {
    return localStorage.getItem(USER_ID_KEY)?.trim() || DEFAULT_USER_ID;
  } catch {
    return DEFAULT_USER_ID;
  }
}

export function setUserId(nextId: string): string {
  const sanitized = nextId.trim() || DEFAULT_USER_ID;
  try {
    localStorage.setItem(USER_ID_KEY, sanitized);
  } catch {
    // Ignore storage quota errors
  }
  return sanitized;
}
