import { query } from '../db.js';

// Admin: list all appointments in the system.
export async function listAllAppointments(_req, res) {
  const rows = await query(
    `SELECT a.id, a.status, a.reason, a.created_at,
            s.slot_at,
            u.email AS patient_email, u.full_name AS patient_name,
            d.full_name AS doctor_name, d.specialization
       FROM appointments a
       JOIN doctor_slots s ON s.id = a.slot_id
       JOIN users u        ON u.id = a.user_id
       JOIN doctors d      ON d.id = a.doctor_id
      ORDER BY s.slot_at DESC
      LIMIT 200`
  );
  res.json({ appointments: rows });
}

// Admin: add an open slot for a doctor.
export async function createSlot(req, res) {
  const { doctorId, slotAt } = req.body || {};
  if (!doctorId || !slotAt) {
    return res.status(400).json({ error: 'doctorId and slotAt are required' });
  }
  const result = await query(
    'INSERT INTO doctor_slots (doctor_id, slot_at) VALUES (?, ?)',
    [doctorId, slotAt]
  );
  res.status(201).json({ id: result.insertId });
}

export async function deleteSlot(req, res) {
  const { id } = req.params;
  await query('DELETE FROM doctor_slots WHERE id = ?', [id]);
  res.json({ id: Number(id), deleted: true });
}
