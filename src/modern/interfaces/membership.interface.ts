import { BillingInterval, MembershipState } from '../types/shared.types';
import { MembershipPeriod } from './membership-period.interface';

export interface CreateMembership {
  name: string; // name of the membership
  recurringPrice: number; // price the user has to pay for every period
  validFrom: Date; // start of the validity
  paymentMethod: string; // which payment method will be used to pay for the periods
  billingInterval: BillingInterval; // the interval unit of the periods
  billingPeriods: number; // the number of periods the membership has
}

export interface Membership extends CreateMembership {
  id: number; // the id of the membership
  uuid: string; // the uuid of the membership
  state: MembershipState; // indicates the state of the membership
  user: number; // the user that the membership is assigned to
  validUntil: Date; // end of the validity
  assignedBy: string; // the user that assigned the membership to the user
}

export interface MembershipResponse {
  membership: Membership;
  periods: MembershipPeriod[];
}

export interface CreateMembershipResponse {
  membership: Membership;
  membershipPeriods: MembershipPeriod[];
}
