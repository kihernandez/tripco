// frankfurter.mjs

// Convert Currency
export async function convertCurrency(amount, from, to) {
  const url = `https://api.frankfurter.app/latest?amount=${amount}&from=${from}&to=${to}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error("Currency conversion failed");
  return res.json();
}

export async function getCurrencies() {
  const res = await fetch("https://api.frankfurter.app/currencies");
  if (!res.ok) throw new Error("Failed to load currencies");
  return res.json();
}
