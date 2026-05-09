import request from 'supertest';
import app from 'src/index';
import { getAllMemberships, createMembership } from 'src/modern/services/membership.service';
import {
  CreateMembershipResponse,
  Membership,
  MembershipResponse,
} from 'src/modern/interfaces/membership.interface';
import { ValidationException } from 'src/modern/exceptions/validation.exception';
import { validateMembership } from 'src/modern/validations/membership.validation';

jest.mock('src/modern/services/membership.service', () => ({
  getAllMemberships: jest.fn(),
  createMembership: jest.fn(),
}));

jest.mock('src/modern/validations/membership.validation', () => ({
  validateMembership: jest.fn(),
}));

const mockGetAllMemberships = getAllMemberships as jest.MockedFunction<typeof getAllMemberships>;
const mockCreateMembership = createMembership as jest.MockedFunction<typeof createMembership>;

const mockValidateMembership = validateMembership as jest.MockedFunction<typeof validateMembership>;

const membership: Membership = {
  id: 1,
  uuid: '123e4567-e89b-12d3-a456-426614174000',
  name: 'Test Membership',
  recurringPrice: 50,
  paymentMethod: 'credit_card',
  billingInterval: 'monthly',
  billingPeriods: 6,
  validFrom: new Date('2024-01-01T00:00:00Z'),
  validUntil: new Date('2024-07-01T00:00:00Z'),
  state: 'active',
  user: 2000,
  assignedBy: 'Admin',
};

const mockCreateMembershipResponse: CreateMembershipResponse = {
  membership: membership,
  membershipPeriods: [],
};

const mockMembershipResponse: MembershipResponse = {
  membership: membership,
  periods: [],
};

describe('Membership Routes', () => {
  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('GET /memberships', () => {
    beforeEach(() => {
      mockGetAllMemberships.mockReturnValue([mockMembershipResponse]);
    });

    it('should return 200 with memberships', async () => {
      const res = await request(app).get('/memberships');

      expect(res.status).toBe(200);
      expect(res.body).toHaveLength(1);
    });
  });

  describe('POST /memberships', () => {
    beforeEach(() => {
      mockValidateMembership.mockReturnValue(undefined);
      mockCreateMembership.mockReturnValue(mockCreateMembershipResponse);
    });

    it('should return 201 on successful create', async () => {
      const res = await request(app).post('/memberships').send({ name: 'Test' });

      expect(res.status).toBe(201);
    });

    it('should return 400 when validation fails', async () => {
      mockValidateMembership.mockImplementation(() => {
        throw new ValidationException('missingMandatoryFields');
      });

      const res = await request(app).post('/memberships').send({});

      expect(res.status).toBe(400);
      expect(res.body.message).toBe('missingMandatoryFields');
    });
  });
});
