export function formatPkr(amount: number): string {
  const rounded = Math.round(amount);
  return `Rs. ${rounded.toLocaleString("en-PK")}`;
}

export function normalizePkMobile(input: string): string {
  return input.replace(/\D/g, "");
}

export function isValidPkMobile(input: string): boolean {
  return /^03[0-9]{9}$/.test(normalizePkMobile(input));
}
