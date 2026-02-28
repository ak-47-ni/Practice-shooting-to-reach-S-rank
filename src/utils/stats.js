export function calculateHitRate(clicks, hits) {
  if (!Number.isFinite(clicks) || clicks <= 0) {
    return 0;
  }

  const safeHits = Number.isFinite(hits) ? hits : 0;
  const ratio = (safeHits / clicks) * 100;

  if (!Number.isFinite(ratio) || ratio < 0) {
    return 0;
  }

  return Math.min(100, ratio);
}
