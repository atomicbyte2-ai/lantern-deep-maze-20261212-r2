// Run timing and grading: every run is timed and counted, graded vs par.
export function formatRunTime(seconds) {
  const s = Math.max(0, seconds);
  const m = Math.floor(s / 60);
  const rest = s - m * 60;
  return `${String(m).padStart(2, '0')}:${rest.toFixed(1).padStart(4, '0')}`;
}
export function formatClock(seconds) {
  const s = Math.max(0, Math.ceil(seconds));
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
}
export function gradeForRun(elapsed, par, relics, relicsTotal, wrongTurns) {
  let score = 100;
  score -= Math.max(0, (elapsed - par) / par) * 55;
  score -= (relicsTotal - relics) * 6;
  score -= wrongTurns * 3;
  if (score >= 88) return 'S';
  if (score >= 74) return 'A';
  if (score >= 58) return 'B';
  if (score >= 40) return 'C';
  return 'D';
}
