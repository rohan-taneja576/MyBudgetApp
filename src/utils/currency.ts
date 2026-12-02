const MAX_MONEY = 100_000_000;

export function roundMoney(amount: number): number {
  const sign = amount < 0 ? -1 : 1;
  return (sign * Math.round(Math.abs(amount) * 100)) / 100;
}

function formatIndianInteger(digits: string): string {
  if (digits.length <= 3) return digits;
  const head = digits.slice(0, -3);
  const tail = digits.slice(-3);
  return `${head.replace(/\B(?=(\d{2})+(?!\d))/g, ',')},${tail}`;
}

export function formatINR(amount: number): string {
  if (!Number.isFinite(amount)) return '₹0';
  const negative = amount < 0;
  const rounded = roundMoney(Math.abs(amount));
  const [whole, fraction] = rounded.toFixed(2).split('.') as [string, string];
  const body = fraction === '00' ? formatIndianInteger(whole) : `${formatIndianInteger(whole)}.${fraction}`;
  return `${negative ? '-' : ''}₹${body}`;
}

export function formatPercent(value: number): string {
  if (!Number.isFinite(value)) return '0%';
  const rounded = Math.round(value * 10) / 10;
  return Number.isInteger(rounded) ? `${rounded}%` : `${rounded.toFixed(1)}%`;
}

export function sanitizeAmountInput(value: string): string {
  const cleaned = value.replace(/[^\d.]/g, '');
  const [whole, ...rest] = cleaned.split('.');
  if (rest.length === 0) return whole ?? '';
  return `${whole}.${rest.join('').slice(0, 2)}`;
}

export function parseMoney(input: string, allowZero = false): number | null {
  const cleaned = input.replace(/,/g, '').trim();
  if (!/^\d+(\.\d{1,2})?$/.test(cleaned)) return null;
  const value = roundMoney(Number(cleaned));
  if (!Number.isFinite(value) || value > MAX_MONEY) return null;
  if (allowZero ? value < 0 : value <= 0) return null;
  return value;
}

export { MAX_MONEY };
