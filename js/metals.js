// Cours du jour de l'or et de l'argent, par gramme de métal pur (données ouvertes fawazahmed0/currency-api, sans clé).

import { fetchJSON } from './ui.js';

const OUNCE = 31.1034768; // grammes dans une once troy
const SOURCES = ['https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@latest/v1/currencies', 'https://latest.currency-api.pages.dev/v1/currencies'];

export const CURRENCIES = ['EUR', 'CHF', 'GBP', 'USD', 'CAD', 'TRY', 'MAD', 'DZD', 'TND', 'EGP', 'SAR', 'AED', 'QAR', 'KWD', 'XOF', 'XAF'];
export const KARATS = [24, 22, 21, 18, 14, 9];

async function perGram(metal, currency) {
  let error;
  for (const source of SOURCES) {
    try {
      const data = await fetchJSON(`${source}/${metal}.min.json`, { timeout: 12000 });
      const price = data[metal]?.[currency.toLowerCase()] / OUNCE;
      if (price > 0) return { price, date: data.date };
      throw new Error('Cours absent');
    } catch (e) { error = e; }
  }
  throw error;
}

/** { gold, silver, date } dans la monnaie demandée. */
export async function metalPrices(currency) {
  const [gold, silver] = await Promise.all([perGram('xau', currency), perGram('xag', currency)]);
  return { gold: gold.price, silver: silver.price, date: gold.date };
}