/**
 * Returns true during the Christmas & New Year holiday window (Dec 18 – Jan 2).
 */
export function isHolidaySeason(date = new Date()): boolean {
  const month = date.getMonth(); // 0 = Jan, 11 = Dec
  const day = date.getDate();
  return (month === 11 && day >= 18) || (month === 0 && day <= 2);
}

/**
 * Contextual seasonal greeting shown in subtle holiday accents.
 */
export function getHolidayGreeting(date = new Date()): string {
  const month = date.getMonth();
  const day = date.getDate();
  if (month === 11 && day <= 26) {
    return 'Merry Christmas';
  }
  if (month === 11 && day >= 27) {
    return 'Wishing You a Warm New Year';
  }
  return 'Happy New Year 2027';
}
