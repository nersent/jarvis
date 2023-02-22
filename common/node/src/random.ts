export const getRandomInt = (min: number, max: number): number => {
  return Math.floor(Math.random() * (max - min + 1)) + min;
};

export const getRandomItem = <T>(items: T[]): T => {
  const randomIndex = getRandomInt(0, items.length - 1);
  return items[randomIndex];
};
