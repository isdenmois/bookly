export const getSpeed = (lastDay: number, count: number) => Math.max(lastDay / count, 1);

export const roundSpeed = (speed: number) => Math.round(speed * 10) / 10;
