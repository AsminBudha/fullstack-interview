import { CreateMembership } from 'src/modern/interfaces/membership.interface';
import { validateMembership } from 'src/modern/validations/membership.validation';

describe('membership validation', () => {
  it('should validate a valid membership', () => {
    const validMembership = {
      name: 'Premium Membership',
      recurringPrice: 50,
      billingInterval: 'monthly',
      billingPeriods: 6,
      paymentMethod: 'credit_card',
    } as CreateMembership;

    expect(() => validateMembership(validMembership)).not.toThrow();
  });

  it('should throw an error for missing mandatory fields (name)', () => {
    const invalidMembership = {
      billingInterval: 'monthly',
      billingPeriods: 6,
      paymentMethod: 'credit_card',
    } as CreateMembership;

    expect(() => validateMembership(invalidMembership)).toThrow('missingMandatoryFields');
  });

  it('should throw an error for missing mandatory fields (recurringPrice)', () => {
    const invalidMembership = {
      name: 'Premium Membership',
      billingInterval: 'monthly',
      billingPeriods: 6,
      paymentMethod: 'credit_card',
    } as CreateMembership;

    expect(() => validateMembership(invalidMembership)).toThrow('missingMandatoryFields');
  });

  it('should throw an error for negative recurring price', () => {
    const invalidMembership = {
      name: 'Premium Membership',
      recurringPrice: -50,
      billingInterval: 'monthly',
      billingPeriods: 6,
      paymentMethod: 'credit_card',
    } as CreateMembership;

    expect(() => validateMembership(invalidMembership)).toThrow('negativeRecurringPrice');
  });

  it('should throw an error for cash payment method with price above 100', () => {
    const invalidMembership = {
      name: 'Premium Membership',
      recurringPrice: 150,
      billingInterval: 'monthly',
      billingPeriods: 6,
      paymentMethod: 'cash',
    } as CreateMembership;

    expect(() => validateMembership(invalidMembership)).toThrow('cashPriceBelow100');
  });

  it('should throw an error for monthly billing with more than 12 periods', () => {
    const invalidMembership = {
      name: 'Premium Membership',
      recurringPrice: 50,
      billingInterval: 'monthly',
      billingPeriods: 13,
      paymentMethod: 'credit_card',
    } as CreateMembership;

    expect(() => validateMembership(invalidMembership)).toThrow('billingPeriodsMoreThan12Months');
  });

  it('should throw an error for monthly billing with less than 6 periods', () => {
    const invalidMembership = {
      name: 'Premium Membership',
      recurringPrice: 50,
      billingInterval: 'monthly',
      billingPeriods: 5,
      paymentMethod: 'credit_card',
    } as CreateMembership;

    expect(() => validateMembership(invalidMembership)).toThrow('billingPeriodsLessThan6Months');
  });

  it('should throw an error for yearly billing with more than 3 periods', () => {
    const invalidMembership = {
      name: 'Premium Membership',
      recurringPrice: 50,
      billingInterval: 'yearly',
      billingPeriods: 4,
      paymentMethod: 'credit_card',
    } as CreateMembership;

    expect(() => validateMembership(invalidMembership)).toThrow('billingPeriodsLessThan3Years');
  });

  it('should throw an error for yearly billing with more than 10 periods', () => {
    const invalidMembership = {
      name: 'Premium Membership',
      recurringPrice: 50,
      billingInterval: 'yearly',
      billingPeriods: 11,
      paymentMethod: 'credit_card',
    } as CreateMembership;

    expect(() => validateMembership(invalidMembership)).toThrow('billingPeriodsMoreThan10Years');
  });

  it('should throw an error for invalid billing interval', () => {
    const invalidMembership = {
      name: 'Premium Membership',
      recurringPrice: 50,
      billingInterval: 'weekly',
      billingPeriods: 6,
      paymentMethod: 'credit_card',
    } as CreateMembership;

    expect(() => validateMembership(invalidMembership)).toThrow('invalidBillingPeriods');
  });

  it('should validate a valid yearly membership', () => {
    const validMembership = {
      name: 'Premium Membership',
      recurringPrice: 50,
      billingInterval: 'yearly',
      billingPeriods: 3,
      paymentMethod: 'credit_card',
    } as CreateMembership;

    expect(() => validateMembership(validMembership)).not.toThrow();
  });
});
