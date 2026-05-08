import request from 'supertest';
import app from 'src/index';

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
