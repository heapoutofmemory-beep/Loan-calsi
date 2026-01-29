// shared/loan-calsi-shared/index.ts
export * from './domain/UserDetails';
export function formatCurrency(amount: number, currency: string = 'USD'): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: currency,
  }).format(amount);
}

export const API_VERSION = '1.0.0';
