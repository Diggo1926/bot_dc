export function parseCriticalRange(critical) {
  const text = String(critical ?? '').trim().toLowerCase();
  const rangeMatch = text.match(/(\d+)\s*-\s*20/);
  if (rangeMatch) return Number(rangeMatch[1]);

  const singleMatch = text.match(/^(\d+)/);
  if (singleMatch) return Number(singleMatch[1]);

  return 20;
}

export function isCriticalThreat(naturalRoll, critical) {
  if (!Number.isFinite(naturalRoll)) return false;
  const minimum = parseCriticalRange(critical);
  return naturalRoll >= minimum;
}
