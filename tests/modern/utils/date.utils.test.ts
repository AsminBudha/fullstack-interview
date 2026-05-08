import { addByBillingInterval } from 'src/modern/utils/date.utils';

describe('Date Utils', () => {
  describe('addByBillingInterval', () => {
    it('should add the correct number of days for weekly billing interval', () => {
      const date = new Date('2024-01-01T00:00:00.000Z');
      const result = addByBillingInterval(date, 'weekly', 2);
      expect(result.toISOString()).toBe(new Date('2024-01-15T00:00:00.000Z').toISOString());
    });

    it('should add the correct number of months for monthly billing interval', () => {
      const date = new Date('2024-01-01T00:00:00.000Z');
      const result = addByBillingInterval(date, 'monthly', 3);
      expect(result.toISOString()).toBe(new Date('2024-04-01T00:00:00.000Z').toISOString());
    });

    it('should add the correct number of years for yearly billing interval', () => {
      const date = new Date('2024-01-01T00:00:00.000Z');
      const result = addByBillingInterval(date, 'yearly', 2);
      expect(result.toISOString()).toBe(new Date('2026-01-01T00:00:00.000Z').toISOString());
    });

    it('should default billingPeriods to 1 if not provided', () => {
      const date = new Date('2024-01-01T00:00:00.000Z');
      const result = addByBillingInterval(date, 'monthly');
      expect(result.toISOString()).toBe(new Date('2024-02-01T00:00:00.000Z').toISOString());
    });

    it('should return same date when unknown billing interval is provided', () => {
      const date = new Date('2024-01-01T00:00:00.000Z');
      const result = addByBillingInterval(date, 'unknown' as any);
      expect(result.toISOString()).toBe(date.toISOString());
    });
  });
});
