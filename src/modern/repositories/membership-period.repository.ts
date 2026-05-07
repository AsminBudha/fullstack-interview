import { MembershipPeriod } from '../interfaces/membership-period.interface';

import membershipPeriodsJson from '../../data/membership-periods.json';

export function queryAllMembershipPeriods(): MembershipPeriod[] {
  return membershipPeriodsJson.map((period) => {
    return {
      ...period,
      start: new Date(period.start),
      end: new Date(period.end),
    } as MembershipPeriod;
  });
}
