import type { Membership } from 'src/modern/interfaces/membership.interface';

const mockData = () => [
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
];

jest.mock('src/data/memberships.json', () => mockData());

let queryAllMemberships: () => Membership[];
let addMembership: (m: Membership) => void;
let countMemberships: () => number;

describe('MembershipRepository', () => {
  beforeEach(() => {
    jest.resetModules();
    jest.mock('src/data/memberships.json', () => mockData());
    const repo = require('src/modern/repositories/membership.repository');
    queryAllMemberships = repo.queryAllMemberships;
    addMembership = repo.addMembership;
    countMemberships = repo.countMemberships;
  });

  it('should map userId to user and parse dates', () => {
    const result: Membership[] = queryAllMemberships();
    expect(result[0].user).toBe(2000);
    expect(result[0].validFrom).toEqual(new Date('2023-01-01'));
    expect(result[0].validUntil).toEqual(new Date('2023-12-31'));
  });

  it('should add a new membership', () => {
    const newMembership: Membership = {
      id: 2,
      uuid: '123e4567-e89b-12d3-a456-426614174001',
      name: 'Gold Plan',
      user: 2001,
      recurringPrice: 100,
      validFrom: new Date('2023-02-01'),
      validUntil: new Date('2023-11-30'),
      state: 'active',
      paymentMethod: 'paypal',
      billingInterval: 'monthly',
      billingPeriods: 10,
      assignedBy: 'Admin',
    };

    addMembership(newMembership);

    const result = queryAllMemberships();
    expect(result).toContainEqual(newMembership);
  });

  it('should count memberships', () => {
    const count = countMemberships();
    expect(count).toBe(1);
  });
});
