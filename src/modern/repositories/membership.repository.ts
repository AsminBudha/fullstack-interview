import { Membership } from '../interfaces/membership.interface';

import membershipsJson from '../../data/memberships.json';

// Preprocess the memberships data to convert userId to number and validFrom/validUntil to Date objects
let memberships: Membership[] = membershipsJson.map((membership) => {
  return {
    ...membership,
    user: Number(membership.userId), // Convert userId to number
    validFrom: new Date(membership.validFrom),
    validUntil: new Date(membership.validUntil),
  } as Membership;
});

export function queryAllMemberships(): Membership[] {
  return [...memberships];
}

export function countMemberships(): number {
  return memberships.length;
}

export function addMembership(membership: Membership): void {
  memberships = [...memberships, membership];
}
