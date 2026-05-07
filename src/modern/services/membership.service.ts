import { MembershipResponse } from '../interfaces/membership.interface';
import { queryAllMembershipPeriods } from '../repositories/membership-period.repository';
import { queryAllMemberships } from '../repositories/membership.repository';

export function getAllMemberships(): MembershipResponse[] {
  const result: MembershipResponse[] = [];
  const memberships = queryAllMemberships();
  const membershipPeriods = queryAllMembershipPeriods();

  for (const membership of memberships) {
    const periods = membershipPeriods.filter((p) => p.membership === membership.id);

    result.push({ membership, periods });
  }

  return result;
}
