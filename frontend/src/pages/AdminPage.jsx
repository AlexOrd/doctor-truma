import { useEffect, useState } from 'react';
import { api } from '../api/client.js';

function formatSlot(iso) {
  return new Date(iso).toLocaleString('uk-UA', {
    day: '2-digit', month: '2-digit', year: 'numeric',
    hour: '2-digit', minute: '2-digit',
  });
}

export default function AdminPage() {
  const [appointments, setAppointments] = useState([]);
  const [newSlot, setNewSlot] = useState({ doctorId: 1, slotAt: '' });
  const [msg, setMsg] = useState(null);

  function reload() {
    api.get('/admin/appointments').then(({ data }) => setAppointments(data.appointments));
  }

  useEffect(reload, []);

  async function handleCreateSlot(e) {
    e.preventDefault();
    setMsg(null);
    try {
      await api.post('/admin/slots', newSlot);
      setMsg('Слот створено');
      setNewSlot({ doctorId: 1, slotAt: '' });
    } catch (err) {
      setMsg(err.response?.data?.error || 'Помилка');
    }
  }

  return (
    <section>
      <h1 className="page-title">Адмінка</h1>

      <div className="admin-grid">
        <div>
          <h2>Додати новий слот</h2>
          <form className="form form--inline" onSubmit={handleCreateSlot}>
            <label className="form__field">
              <span>ID лікаря</span>
              <input
                type="number"
                value={newSlot.doctorId}
                onChange={(e) => setNewSlot({ ...newSlot, doctorId: +e.target.value })}
                required
              />
            </label>
            <label className="form__field">
              <span>Дата і час</span>
              <input
                type="datetime-local"
                value={newSlot.slotAt}
                onChange={(e) => setNewSlot({ ...newSlot, slotAt: e.target.value })}
                required
              />
            </label>
            <button className="btn btn--primary">Створити</button>
          </form>
          {msg && <p className="form__hint">{msg}</p>}
        </div>
      </div>

      <h2>Усі записи в системі</h2>
      <table className="table">
        <thead>
          <tr>
            <th>Дата і час</th>
            <th>Пацієнт</th>
            <th>Лікар</th>
            <th>Причина</th>
            <th>Статус</th>
          </tr>
        </thead>
        <tbody>
          {appointments.map((a) => (
            <tr key={a.id} className={`row--${a.status}`}>
              <td>{formatSlot(a.slot_at)}</td>
              <td>
                {a.patient_name}
                <br />
                <small>{a.patient_email}</small>
              </td>
              <td>{a.doctor_name}</td>
              <td>{a.reason || '—'}</td>
              <td>{a.status}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
