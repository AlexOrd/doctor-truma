import { Router } from 'express';
import {
  listAllAppointments,
  createSlot,
  deleteSlot,
} from '../controllers/admin.controller.js';
import { requireAuth, requireAdmin } from '../middleware/auth.js';

const router = Router();

router.use(requireAuth, requireAdmin);

router.get('/appointments', listAllAppointments);
router.post('/slots', createSlot);
router.delete('/slots/:id', deleteSlot);

export default router;
