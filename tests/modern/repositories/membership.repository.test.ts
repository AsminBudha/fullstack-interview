import type { Membership } from 'src/modern/interfaces/membership.interface';

jest.mock('src/data/memberships.json', () => [
  {
    id: 1,
    uuid: '123e4567-e89b-12d3-a456-426614174000',
    name: 'Platinum Plan',
    userId: 2000,
    recurringPrice: 150,
    validFrom: '2023-01-01',
    validUntil: '2023-12-31',
    state: 'active',
    assignedBy: 'Admin',
    paymentMethod: 'credit card',
    billingInterval: 'monthly',
    billingPeriods: 12,
  },
]);

import { queryAllMemberships } from 'src/modern/repositories/membership.repository';

describe('MembershipRepository', () => {
  it('should map userId to user and parse dates', () => {
    const result: Membership[] = queryAllMemberships();
    expect(result[0].user).toBe(2000);
    expect(result[0].validFrom).toEqual(new Date('2023-01-01'));
    expect(result[0].validUntil).toEqual(new Date('2023-12-31'));
  });
});
