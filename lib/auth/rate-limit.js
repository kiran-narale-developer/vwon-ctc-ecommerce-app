const WINDOW_MS = 15 * 60 * 1000;
const MAX_ATTEMPTS = 40;
const attempts = new Map();

export function getClientKey(request) {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    return forwarded.split(",")[0].trim();
  }

  return request.headers.get("x-real-ip") || "local";
}

export function consumeLoginAttempt(key) {
  const now = Date.now();
  const current = attempts.get(key);

  if (!current || now - current.startedAt > WINDOW_MS) {
    attempts.set(key, { startedAt: now, count: 1 });
    return { allowed: true, remaining: MAX_ATTEMPTS - 1 };
  }

  if (current.count >= MAX_ATTEMPTS) {
    return { allowed: false, remaining: 0 };
  }

  current.count += 1;
  attempts.set(key, current);
  return { allowed: true, remaining: MAX_ATTEMPTS - current.count };
}
