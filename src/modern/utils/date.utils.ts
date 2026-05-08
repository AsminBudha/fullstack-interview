import { BillingInterval } from '../types/shared.types';

export function addByBillingInterval(
  date: Date,
  billingInterval: BillingInterval,
  billingPeriods: number = 1
): Date {
  const newDate = new Date(date);

  switch (billingInterval) {
    case 'weekly':
      newDate.setUTCDate(newDate.getUTCDate() + 7 * billingPeriods);
      break;
    case 'monthly':
      newDate.setUTCMonth(newDate.getUTCMonth() + 1 * billingPeriods);
      break;
    case 'yearly':
      newDate.setUTCFullYear(newDate.getUTCFullYear() + 1 * billingPeriods);
      break;
  }

  return newDate;
}
