import express, { Request, Response } from 'express';
import { createMembership, getAllMemberships } from '../services/membership.service';
import { CreateMembership } from '../interfaces/membership.interface';
import { validateMembership } from '../validations/membership.validation';

const router = express.Router();

router.get('/', (req: Request, res: Response) => {
  const result = getAllMemberships();

  res.status(200).json(result);
});

router.post('/', (req: Request, res: Response) => {
  const payload = req.body as CreateMembership;
  validateMembership(payload);

  const result = createMembership(payload);
  return res.status(201).json(result);
});

export default router;
