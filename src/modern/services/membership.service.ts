import { v4 as uuidv4 } from 'uuid';

import {
  addMembership,
  countMemberships,
  queryAllMemberships,
} from '../repositories/membership.repository';
import {
  addMembershipPeriod,
  queryAllMembershipPeriods,
} from '../repositories/membership-period.repository';
import { MembershipPeriod } from '../interfaces/membership-period.interface';
import {
  CreateMembership,
  CreateMembershipResponse,
  MembershipResponse,
} from '../interfaces/membership.interface';
import { addByBillingInterval } from '../utils/date.utils';
import { MembershipState } from '../types/shared.types';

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

export function createMembership(membership: CreateMembership): CreateMembershipResponse {
  // Implementation for creating a new membership
  const userId = 2000;

  const validFrom = membership.validFrom ? new Date(membership.validFrom) : new Date();
  const validUntil = addByBillingInterval(
    validFrom,
    membership.billingInterval,
    membership.billingPeriods
  );

  let state: MembershipState = 'active';
  if (validFrom > new Date()) {
    state = 'pending';
  }
  if (validUntil < new Date()) {
    state = 'expired';
  }

  const numOfMemberships = countMemberships();
  const newMembership = {
    id: numOfMemberships + 1,
    uuid: uuidv4(),
    name: membership.name,
    state,
    validFrom: validFrom,
    validUntil: validUntil,
    user: userId,
    paymentMethod: membership.paymentMethod,
    recurringPrice: membership.recurringPrice,
    billingPeriods: membership.billingPeriods,
    billingInterval: membership.billingInterval,
    assignedBy: 'Admin', // Hardcoded as userId is also hardcoded
  };
  addMembership(newMembership);

  const membershipPeriods = [];
  let periodStart = validFrom;
  for (let i = 0; i < membership.billingPeriods; i++) {
    const validFrom = periodStart;
    const validUntil = addByBillingInterval(validFrom, membership.billingInterval);
    const period: MembershipPeriod = {
      id: i + 1,
      uuid: uuidv4(),
      membership: newMembership.id,
      start: validFrom,
      end: validUntil,
      state: 'planned',
    };

    membershipPeriods.push(period);
    addMembershipPeriod(period);
    periodStart = validUntil;
  }

  return { membership: newMembership, membershipPeriods: membershipPeriods };
}
