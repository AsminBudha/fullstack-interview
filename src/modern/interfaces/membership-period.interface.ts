import { MembershipPeriodState } from '../types/shared.types';

export interface MembershipPeriod {
  id: number; // the id of the membership period
  uuid: string; // the uuid of the membership period
  membership: number; // membership the period is attached to
  start: Date; // indicates the start of the period
  end: Date; // indicates the end of the period
  state: MembershipPeriodState; // indicates the state of the period
}
