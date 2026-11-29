export const dateFromDayOfYear = (day: number): Date => {
  const date = new Date();

  date.setMonth(0, day);

  return date;
};
