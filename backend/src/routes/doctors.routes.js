import { Router } from 'express';
import { listDoctors, getDoctorWithSlots } from '../controllers/doctors.controller.js';

const router = Router();

router.get('/', listDoctors);
router.get('/:id', getDoctorWithSlots);

export default router;
