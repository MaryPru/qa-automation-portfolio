export const parsePrice = (text: string): number => Number(text.replace(/[^0-9.]/g, ''));

export const money = (value: number): number => Math.round(value * 100) / 100;
