import { MembershipPeriod } from '../interfaces/membership-period.interface';

import membershipPeriodsJson from '../../data/membership-periods.json';

let membershipPeriods: MembershipPeriod[] = membershipPeriodsJson.map((period) => {
  return {
    ...period,
    start: new Date(period.start),
    end: new Date(period.end),
  } as MembershipPeriod;
});

export function queryMembershipPeriodsByMembershipId(membershipId: number): MembershipPeriod[] {
  return [...membershipPeriods.filter((period) => period.membership === membershipId)];
}

export function queryAllMembershipPeriods(): MembershipPeriod[] {
  return [...membershipPeriods];
}

export function addMembershipPeriod(membershipPeriod: MembershipPeriod): void {
  membershipPeriods = [...membershipPeriods, membershipPeriod];
}
