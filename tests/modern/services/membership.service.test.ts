import { getAllMemberships } from 'src/modern/services/membership.service';
import { Membership, MembershipResponse } from 'src/modern/interfaces/membership.interface';
import { MembershipPeriod } from 'src/modern/interfaces/membership-period.interface';

import { queryAllMemberships } from 'src/modern/repositories/membership.repository';
import { queryAllMembershipPeriods } from 'src/modern/repositories/membership-period.repository';

jest.mock('src/modern/repositories/membership.repository', () => ({
  queryAllMemberships: jest.fn(),
}));

jest.mock('src/modern/repositories/membership-period.repository', () => ({
  queryAllMembershipPeriods: jest.fn(),
}));

const mockQueryMemberships = queryAllMemberships as jest.MockedFunction<typeof queryAllMemberships>;
const mockQueryPeriods = queryAllMembershipPeriods as jest.MockedFunction<
  typeof queryAllMembershipPeriods
>;

describe('MembershipService', () => {
  it('should return all memberships', async () => {
    const membership: Membership = {
      id: 1,
      uuid: '123e4567-e89b-12d3-a456-426614174000',
      name: 'Premium Membership',
      user: 1,
      recurringPrice: 29.99,
      validFrom: new Date('2024-01-01'),
      validUntil: new Date('2024-12-31'),
      state: 'active',
      paymentMethod: 'credit_card',
      billingInterval: 'month',
      billingPeriods: 12,
    };

    const membershipPeriod: MembershipPeriod = {
      id: 1,
      uuid: '123e4567-e89b-12d3-a456-426614174001',
      membership: 1,
      start: new Date('2024-01-01'),
      end: new Date('2024-01-31'),
      state: 'paid',
    };

    mockQueryMemberships.mockReturnValue([membership]);
    mockQueryPeriods.mockReturnValue([membershipPeriod]);

    const expectedResponse: MembershipResponse[] = [
      {
        membership,
        periods: [membershipPeriod],
      },
    ];

    const memberships = getAllMemberships();
    expect(memberships).toEqual(expectedResponse);
  });

  it('should return empty membership periods if periods do not match for a membership', async () => {
    const membership: Membership = {
      id: 2,
      uuid: '123e4567-e89b-12d3-a456-426614174002',
      name: 'Basic Membership',
      user: 2,
      recurringPrice: 9.99,
      validFrom: new Date('2024-01-01'),
      validUntil: new Date('2024-12-31'),
      state: 'active',
      paymentMethod: 'paypal',
      billingInterval: 'month',
      billingPeriods: 12,
    };

    const membershipPeriod: MembershipPeriod = {
      id: 2,
      uuid: '123e4567-e89b-12d3-a456-426614174003',
      membership: 999, // does not match the membership id
      start: new Date('2024-01-01'),
      end: new Date('2024-01-31'),
      state: 'paid',
    };

    mockQueryMemberships.mockReturnValue([membership]);
    mockQueryPeriods.mockReturnValue([membershipPeriod]);

    const expectedResponse: MembershipResponse[] = [
      {
        membership,
        periods: [],
      },
    ];

    const memberships = getAllMemberships();
    expect(memberships).toEqual(expectedResponse);
  });
});
