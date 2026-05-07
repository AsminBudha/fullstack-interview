import type { MembershipPeriod } from 'src/modern/interfaces/membership-period.interface';

jest.mock('src/data/membership-periods.json', () => [
  {
    id: 1,
    uuid: '123e4567-e89b-12d3-a456-426614174000',
    membership: 1,
    start: '2023-01-01',
    end: '2023-01-31',
    state: 'issued',
  },
]);

import { queryAllMembershipPeriods } from 'src/modern/repositories/membership-period.repository';

describe('MembershipPeriodRepository', () => {
  it('should parse start and end dates', () => {
    const result: MembershipPeriod[] = queryAllMembershipPeriods();
    expect(result[0].start).toEqual(new Date('2023-01-01'));
    expect(result[0].end).toEqual(new Date('2023-01-31'));
  });
});
