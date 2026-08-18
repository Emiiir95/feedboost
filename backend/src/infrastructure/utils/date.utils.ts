export const serializeDate = (date: Date): string => {
  return new Date(date).toISOString();
};
