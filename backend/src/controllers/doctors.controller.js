import { query } from '../db.js';

export async function listDoctors(_req, res) {
  const rows = await query(
    `SELECT id, full_name, specialization, photo_url, bio, room_number
       FROM doctors
       ORDER BY id ASC`
  );
  res.json({ doctors: rows });
}

// Returns one doctor + its open slots for the next 14 days.
export async function getDoctorWithSlots(req, res) {
  const { id } = req.params;

  const doctorRows = await query(
    `SELECT id, full_name, specialization, photo_url, bio, room_number
       FROM doctors WHERE id = ?`,
    [id]
  );
  if (doctorRows.length === 0) {
    return res.status(404).json({ error: 'Doctor not found' });
  }

  // Free = slot exists AND is not bound by an active appointment.
  const slotRows = await query(
    `SELECT s.id, s.slot_at
       FROM doctor_slots s
       LEFT JOIN appointments a
         ON a.slot_id = s.id AND a.status IN ('booked', 'completed')
      WHERE s.doctor_id = ?
        AND s.slot_at >= NOW()
        AND s.slot_at <= DATE_ADD(NOW(), INTERVAL 14 DAY)
        AND a.id IS NULL
      ORDER BY s.slot_at ASC`,
    [id]
  );

  res.json({ doctor: doctorRows[0], slots: slotRows });
}
