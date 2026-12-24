export function themeForDate(date) {
  const month = date.getMonth() + 1;
  if (month === 10) return 'halloween';
  if (month === 12 || (month === 1 && date.getDate() <= 6)) return 'craciun';
  return 'munte';
}
