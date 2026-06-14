import { pool, query } from '../db.js';

// Book a slot for the authenticated patient.
// Wrapped in a transaction with FOR UPDATE to prevent two patients
// from booking the same slot concurrently.
export async function createAppointment(req, res) {
  const { slotId, reason } = req.body || {};
  if (!slotId) {
    return res.status(400).json({ error: 'slotId is required' });
  }

  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();

    const [slotRows] = await connection.execute(
      'SELECT id, doctor_id, slot_at FROM doctor_slots WHERE id = ? FOR UPDATE',
      [slotId]
    );
    if (slotRows.length === 0) {
      await connection.rollback();
      return res.status(404).json({ error: 'Slot not found' });
    }

    const [taken] = await connection.execute(
      `SELECT id FROM appointments
        WHERE slot_id = ? AND status IN ('booked', 'completed')`,
      [slotId]
    );
    if (taken.length > 0) {
      await connection.rollback();
      return res.status(409).json({ error: 'Slot already booked' });
    }

    const [result] = await connection.execute(
      `INSERT INTO appointments (user_id, doctor_id, slot_id, reason, status)
       VALUES (?, ?, ?, ?, 'booked')`,
      [req.user.id, slotRows[0].doctor_id, slotId, reason || null]
    );

    await connection.commit();
    res.status(201).json({ id: result.insertId, status: 'booked' });
  } catch (err) {
    await connection.rollback();
    throw err;
  } finally {
    connection.release();
  }
}

export async function listMyAppointments(req, res) {
  const rows = await query(
    `SELECT a.id, a.status, a.reason, a.created_at,
            s.slot_at,
            d.full_name AS doctor_name, d.specialization
       FROM appointments a
       JOIN doctor_slots s ON s.id = a.slot_id
       JOIN doctors d      ON d.id = a.doctor_id
      WHERE a.user_id = ?
      ORDER BY s.slot_at DESC`,
    [req.user.id]
  );
  res.json({ appointments: rows });
}

export async function cancelAppointment(req, res) {
  const { id } = req.params;
  const rows = await query(
    'SELECT user_id, status FROM appointments WHERE id = ?',
    [id]
  );
  if (rows.length === 0) {
    return res.status(404).json({ error: 'Appointment not found' });
  }
  if (rows[0].user_id !== req.user.id) {
    return res.status(403).json({ error: 'Not your appointment' });
  }
  if (rows[0].status === 'cancelled') {
    return res.status(409).json({ error: 'Already cancelled' });
  }
  await query("UPDATE appointments SET status = 'cancelled' WHERE id = ?", [id]);
  res.json({ id: Number(id), status: 'cancelled' });
}
