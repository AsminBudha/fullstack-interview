import request from 'supertest';
import app from 'src/index';

jest.mock('src/data/memberships.json', () => [
  {
    id: 1,
    uuid: 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa',
    name: 'Alpha Plan',
    userId: 1001,
    recurringPrice: 50,
    validFrom: '2024-01-01T00:00:00.000Z',
    validUntil: '2024-07-01T00:00:00.000Z',
    state: 'active',
    assignedBy: 'Admin',
    paymentMethod: 'credit_card',
    billingInterval: 'monthly',
    billingPeriods: 6,
  },
  {
    id: 2,
    uuid: 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb',
    name: 'Beta Plan',
    userId: 1002,
    recurringPrice: 75,
    validFrom: '2024-02-01T00:00:00.000Z',
    validUntil: '2024-08-01T00:00:00.000Z',
    state: 'active',
    assignedBy: 'Admin',
    paymentMethod: 'cash',
    billingInterval: 'monthly',
    billingPeriods: 6,
  },
]);

jest.mock('src/data/membership-periods.json', () => [
  {
    id: 1,
    uuid: 'cccccccc-cccc-cccc-cccc-cccccccccccc',
    membership: 1,
    start: '2024-01-01T00:00:00.000Z',
    end: '2024-02-01T00:00:00.000Z',
    state: 'issued',
  },
  {
    id: 2,
    uuid: 'dddddddd-dddd-dddd-dddd-dddddddddddd',
    membership: 2,
    start: '2024-02-01T00:00:00.000Z',
    end: '2024-03-01T00:00:00.000Z',
    state: 'issued',
  },
]);

const LEGACY = '/legacy/memberships';
const MODERN = '/memberships';
const validPayload = {
  name: 'Test Membership',
  recurringPrice: 50,
  paymentMethod: 'credit_card',
  billingInterval: 'monthly',
  billingPeriods: 6,
  validFrom: '2024-01-01T00:00:00.000Z',
};

describe('Legacy vs Modern parity', () => {
  beforeAll(() => jest.spyOn(console, 'error').mockImplementation(() => {}));
  afterAll(() => jest.restoreAllMocks());

  describe('GET — list memberships', () => {
    it('should return 200 with same number of memberships', async () => {
      const [legacyRes, modernRes] = await Promise.all([
        request(app).get(LEGACY),
        request(app).get(MODERN),
      ]);

      expect(legacyRes.status).toBe(200);
      expect(modernRes.status).toBe(200);
      expect(modernRes.body.length).toBe(legacyRes.body.length);
    });

    it('each item should have membership and periods keys', async () => {
      const [legacyRes, modernRes] = await Promise.all([
        request(app).get(LEGACY),
        request(app).get(MODERN),
      ]);

      legacyRes.body.forEach((item: unknown, i: number) => {
        expect(modernRes.body[i]).toHaveProperty('membership');
        expect(modernRes.body[i]).toHaveProperty('periods');
      });
    });

    it('membership fields should match', async () => {
      const [legacyRes, modernRes] = await Promise.all([
        request(app).get(LEGACY),
        request(app).get(MODERN),
      ]);

      legacyRes.body.forEach((item: any, i: number) => {
        const legacyMembership = item.membership;
        const modernMembership = modernRes.body[i].membership;

        expect(modernMembership.name).toBe(legacyMembership.name);
        expect(modernMembership.state).toBe(legacyMembership.state);
        expect(modernMembership.recurringPrice).toBe(legacyMembership.recurringPrice);
        expect(modernMembership.paymentMethod).toBe(legacyMembership.paymentMethod);
        expect(modernMembership.billingInterval).toBe(legacyMembership.billingInterval);
        expect(modernMembership.billingPeriods).toBe(legacyMembership.billingPeriods);
        expect(modernMembership.user).toBe(legacyMembership.userId);
        expect(modernMembership.assignedBy).toBe(legacyMembership.assignedBy);
        expect(new Date(modernMembership.validFrom)).toEqual(new Date(legacyMembership.validFrom));
        expect(new Date(modernMembership.validUntil)).toEqual(
          new Date(legacyMembership.validUntil)
        );
        expect(modernMembership.id).toBe(legacyMembership.id);
        expect(modernMembership.uuid).toBe(legacyMembership.uuid);
      });
    });
  });

  describe('POST — successful create', () => {
    it('should return 201 with matching membership fields', async () => {
      const [legacyRes, modernRes] = await Promise.all([
        request(app).post(LEGACY).send(validPayload),
        request(app).post(MODERN).send(validPayload),
      ]);

      expect(legacyRes.status).toBe(201);
      expect(modernRes.status).toBe(201);

      const legacy = legacyRes.body.membership;
      const modern = modernRes.body.membership;

      expect(modern.name).toBe(legacy.name);
      expect(modern.state).toBe(legacy.state);
      expect(modern.recurringPrice).toBe(legacy.recurringPrice);
      expect(modern.paymentMethod).toBe(legacy.paymentMethod);
      expect(modern.billingInterval).toBe(legacy.billingInterval);
      expect(modern.billingPeriods).toBe(legacy.billingPeriods);
      expect(modern.user).toBe(legacy.user);
    });

    it('should return matching period count and state', async () => {
      const [legacyRes, modernRes] = await Promise.all([
        request(app).post(LEGACY).send(validPayload),
        request(app).post(MODERN).send(validPayload),
      ]);

      const legacyPeriods = legacyRes.body.membershipPeriods;
      const modernPeriods = modernRes.body.membershipPeriods;

      expect(modernPeriods.length).toBe(legacyPeriods.length);
      expect(modernPeriods[0].state).toBe(legacyPeriods[0].state);
    });
  });

  describe('POST — validation errors', () => {
    it('missing mandatory fields returns same status and message', async () => {
      const payload = { ...validPayload, name: undefined };
      const [legacyRes, modernRes] = await Promise.all([
        request(app).post(LEGACY).send(payload),
        request(app).post(MODERN).send(payload),
      ]);
      expect(modernRes.status).toBe(legacyRes.status);
      expect(modernRes.body.message).toBe(legacyRes.body.message);
    });

    it('negative recurringPrice returns same status and message', async () => {
      const payload = { ...validPayload, recurringPrice: -1 };
      const [legacyRes, modernRes] = await Promise.all([
        request(app).post(LEGACY).send(payload),
        request(app).post(MODERN).send(payload),
      ]);
      expect(modernRes.status).toBe(legacyRes.status);
      expect(modernRes.body.message).toBe(legacyRes.body.message);
    });

    it('cash payment over 100 returns same status and message', async () => {
      const payload = { ...validPayload, recurringPrice: 101, paymentMethod: 'cash' };
      const [legacyRes, modernRes] = await Promise.all([
        request(app).post(LEGACY).send(payload),
        request(app).post(MODERN).send(payload),
      ]);
      expect(modernRes.status).toBe(legacyRes.status);
      expect(modernRes.body.message).toBe(legacyRes.body.message);
    });
  });
});
