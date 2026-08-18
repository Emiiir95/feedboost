export const convertCurrency = (currency?: string) => {
  if (!currency) {
    return '';
  }
  if (currency.toLowerCase() === 'eur' || currency === '€') {
    return '€';
  }
  if (currency.toLowerCase() === 'usd' || currency === '$') {
    return '$';
  }
  if (currency.toLowerCase() === 'try' || currency === '₺') {
    return '₺';
  }
  return currency;
};

export const formatCentsToCurrency = (amount: number, currency?: string) => {
  const money = amount / 100;
  return `${money.toFixed(2)} ${convertCurrency(currency)}`;
};

export const formatMoney = (amount: number, currency?: string) => {
  return `${amount.toFixed(2)} ${convertCurrency(currency)}`;
};

export const convertToCents = (amount: number) => {
  return Math.round(amount * 100);
};

export const convertFromCents = (amount: number) => {
  return amount / 100;
};

export const formatEuros = (amount: number): string => {
  return new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' }).format(amount);
};
