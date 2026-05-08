import { createMembership, getAllMemberships } from 'src/modern/services/membership.service';
import {
  CreateMembership,
  Membership,
  MembershipResponse,
} from 'src/modern/interfaces/membership.interface';
import { MembershipPeriod } from 'src/modern/interfaces/membership-period.interface';

import {
  addMembership,
  countMemberships,
  queryAllMemberships,
} from 'src/modern/repositories/membership.repository';
import {
  addMembershipPeriod,
  queryAllMembershipPeriods,
} from 'src/modern/repositories/membership-period.repository';

jest.mock('src/modern/repositories/membership.repository', () => ({
  queryAllMemberships: jest.fn(),
  countMemberships: jest.fn(),
  addMembership: jest.fn(),
}));

jest.mock('src/modern/repositories/membership-period.repository', () => ({
  queryAllMembershipPeriods: jest.fn(),
  addMembershipPeriod: jest.fn(),
}));

const mockQueryMemberships = queryAllMemberships as jest.MockedFunction<typeof queryAllMemberships>;
const mockQueryPeriods = queryAllMembershipPeriods as jest.MockedFunction<
  typeof queryAllMembershipPeriods
>;
const mockCountMemberships = countMemberships as jest.MockedFunction<typeof countMemberships>;
const mockAddMembership = addMembership as jest.MockedFunction<typeof addMembership>;
const mockAddMembershipPeriod = addMembershipPeriod as jest.MockedFunction<
  typeof addMembershipPeriod
>;

describe('MembershipService', () => {
  describe('getAllMemberships', () => {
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
        billingInterval: 'monthly',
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
        billingInterval: 'monthly',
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

    it('should return empty array if there are no memberships', async () => {
      mockQueryMemberships.mockReturnValue([]);
      mockQueryPeriods.mockReturnValue([]);

      const memberships = getAllMemberships();
      expect(memberships).toEqual([]);
    });
  });

  describe('createMembership', () => {
    const membershipData: CreateMembership = {
      name: 'Test Membership',
      recurringPrice: 19.99,
      validFrom: new Date('2024-01-01T00:00:00Z'),
      paymentMethod: 'credit_card',
      billingInterval: 'monthly',
      billingPeriods: 12,
    };

    beforeAll(() => {
      jest.useFakeTimers();
      jest.setSystemTime(new Date('2024-06-01T00:00:00Z'));
      mockCountMemberships.mockReturnValue(0);
    });

    beforeEach(() => {
      jest.clearAllMocks();

      mockAddMembership.mockImplementation(() => {});
      mockAddMembershipPeriod.mockImplementation(() => {});
    });

    afterAll(() => {
      jest.useRealTimers();
      jest.clearAllMocks();
    });

    it('should create a new membership with default state and user', async () => {
      const response = createMembership(membershipData);

      expect(response.membership.id).toBe(1);
      expect(response.membership.name).toBe(membershipData.name);
      expect(response.membership.recurringPrice).toBe(membershipData.recurringPrice);
      expect(response.membership.validFrom).toEqual(membershipData.validFrom);
      expect(response.membership.validUntil).toEqual(new Date('2025-01-01T00:00:00Z'));
      expect(response.membership.paymentMethod).toBe(membershipData.paymentMethod);
      expect(response.membership.billingInterval).toBe(membershipData.billingInterval);
      expect(response.membership.billingPeriods).toBe(membershipData.billingPeriods);
      expect(response.membership.state).toBe('active');
      expect(response.membership.user).toBe(2000);

      expect(response.periods[0].state).toEqual('planned');
    });

    it('should create membership periods based on billing interval and periods', async () => {
      const response = createMembership(membershipData);

      expect(response.periods.length).toBe(membershipData.billingPeriods);
      expect(response.periods[0].start).toEqual(membershipData.validFrom);
      expect(response.periods[0].end).toEqual(new Date('2024-02-01T00:00:00Z'));
    });

    it('should set state to pending if validFrom is in the future', async () => {
      const futureMembershipData = {
        ...membershipData,
        validFrom: new Date('2024-12-01T00:00:00Z'),
      };

      const response = createMembership(futureMembershipData);
      expect(response.membership.state).toBe('pending');
    });

    it('should set state to expired if validUntil is in the past', async () => {
      const pastMembershipData = {
        ...membershipData,
        validFrom: new Date('2023-01-01T00:00:00Z'),
        billingPeriods: 1, // so that validUntil is in the past
      };

      const response = createMembership(pastMembershipData);
      expect(response.membership.state).toBe('expired');
    });

    it('should call addMembership and addMembershipPeriod the correct number of times', async () => {
      createMembership(membershipData);

      expect(mockAddMembership).toHaveBeenCalledTimes(1);
      expect(mockAddMembershipPeriod).toHaveBeenCalledTimes(membershipData.billingPeriods);
    });
  });
});
