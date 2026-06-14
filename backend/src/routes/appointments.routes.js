import { Router } from 'express';
import {
  createAppointment,
  listMyAppointments,
  cancelAppointment,
} from '../controllers/appointments.controller.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

router.use(requireAuth);

router.post('/', createAppointment);
router.get('/mine', listMyAppointments);
router.patch('/:id/cancel', cancelAppointment);

export default router;
