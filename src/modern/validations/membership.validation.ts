import { ValidationException } from '../exceptions/validation.exception';
import { CreateMembership } from '../interfaces/membership.interface';

export function validateMembership(membership: CreateMembership): void {
  if (!membership.name || !membership.recurringPrice) {
    throw new ValidationException('missingMandatoryFields');
  }

  if (membership.recurringPrice < 0) {
    throw new ValidationException('negativeRecurringPrice');
  }

  if (membership.recurringPrice > 100 && membership.paymentMethod === 'cash') {
    throw new ValidationException('cashPriceBelow100');
  }

  if (membership.billingInterval === 'monthly') {
    if (membership.billingPeriods > 12) {
      throw new ValidationException('billingPeriodsMoreThan12Months');
    }
    if (membership.billingPeriods < 6) {
      throw new ValidationException('billingPeriodsLessThan6Months');
    }
  } else if (membership.billingInterval === 'yearly') {
    if (membership.billingPeriods > 3) {
      if (membership.billingPeriods > 10) {
        throw new ValidationException('billingPeriodsMoreThan10Years');
      } else {
        throw new ValidationException('billingPeriodsLessThan3Years');
      }
    }
  } else {
    throw new ValidationException('invalidBillingPeriods');
  }
}
