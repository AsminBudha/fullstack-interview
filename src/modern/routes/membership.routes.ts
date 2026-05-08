import express, { Request, Response } from 'express';
import { getAllMemberships } from '../services/membership.service';

const router = express.Router();

router.get('/', (req: Request, res: Response) => {
  const result = getAllMemberships();

  res.status(200).json(result);
});

router.post('/', (req: Request, res: Response) => {});

export default router;
