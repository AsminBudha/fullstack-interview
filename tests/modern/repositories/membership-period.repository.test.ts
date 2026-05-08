import type { MembershipPeriod } from 'src/modern/interfaces/membership-period.interface';

const mockData = () => [
  {
    id: 1,
    uuid: '123e4567-e89b-12d3-a456-426614174000',
    membership: 1,
    start: '2023-01-01',
    end: '2023-01-31',
    state: 'issued',
  },
];

jest.mock('src/data/membership-periods.json', () => mockData());

let queryAllMembershipPeriods: () => MembershipPeriod[];
let addMembershipPeriod: (m: MembershipPeriod) => void;

describe('MembershipPeriodRepository', () => {
  beforeEach(() => {
    jest.resetModules();
    jest.mock('src/data/membership-periods.json', () => mockData());
    const repo = require('src/modern/repositories/membership-period.repository');
    queryAllMembershipPeriods = repo.queryAllMembershipPeriods;
    addMembershipPeriod = repo.addMembershipPeriod;
  });

  it('should parse start and end dates', () => {
    const result: MembershipPeriod[] = queryAllMembershipPeriods();
    expect(result[0].start).toEqual(new Date('2023-01-01'));
    expect(result[0].end).toEqual(new Date('2023-01-31'));
  });

  it('should add a new membership period', () => {
    const newMembershipPeriod: MembershipPeriod = {
      id: 2,
      uuid: '123e4567-e89b-12d3-a456-426614174001',
      membership: 1,
      start: new Date('2023-02-01'),
      end: new Date('2023-02-28'),
      state: 'issued',
    };

    addMembershipPeriod(newMembershipPeriod);

    const result = queryAllMembershipPeriods();
    expect(result).toContainEqual(newMembershipPeriod);
  });
});
