function normalizeDateKey(value) {
  if (!value) return null;
  if (value instanceof Date) return value.getTime();

  const parsed = new Date(value);
  if (!Number.isNaN(parsed.getTime())) return parsed.getTime();

  return String(value);
}

export function getProfileLastUpdate(profile) {
  return profile.last_update_profile || profile.update_at || profile.create_at || new Date();
}

export function isCacheFresh(cache, lastUpdateProfile) {
  return (
    cache &&
    normalizeDateKey(cache.last_update_profile) === normalizeDateKey(lastUpdateProfile)
  );
}

function parseCacheJson(value) {
  if (!value) return [];
  if (Array.isArray(value)) return value;
  const rawValue = Buffer.isBuffer(value) ? value.toString("utf8") : value;
  try {
    const parsed = typeof rawValue === "string" ? JSON.parse(rawValue) : rawValue;
    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    return [];
  }
}

export function hasCachedAnalysis(cache) {
  return cache?.strengths !== null && cache?.weaknesses !== null && cache?.suggestions !== null;
}

export function getCachedAnalysis(cache) {
  return {
    strengths: parseCacheJson(cache.strengths),
    weaknesses: parseCacheJson(cache.weaknesses),
    suggestions: parseCacheJson(cache.suggestions),
  };
}
