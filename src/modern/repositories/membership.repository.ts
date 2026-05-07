import { Membership } from '../interfaces/membership.interface';

import membershipsJson from '../../data/memberships.json';

export function queryAllMemberships(): Membership[] {
  return membershipsJson.map((membership) => {
    return {
      ...membership,
      user: Number(membership.userId), // Convert userId to number
      validFrom: new Date(membership.validFrom),
      validUntil: new Date(membership.validUntil),
    } as Membership;
  });
}
