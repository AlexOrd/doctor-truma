import { useEffect, useState } from 'react';
import { api } from '../api/client.js';

function formatSlot(iso) {
  return new Date(iso).toLocaleString('uk-UA', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

const STATUS_LABEL = {
  booked: 'Заплановано',
  cancelled: 'Скасовано',
  completed: 'Завершено',
};

export default function MyAppointmentsPage() {
  const [appointments, setAppointments] = useState([]);

  function reload() {
    api.get('/appointments/mine').then(({ data }) => setAppointments(data.appointments));
  }

  useEffect(reload, []);

  async function handleCancel(id) {
    if (!confirm('Скасувати цей запис?')) return;
    await api.patch(`/appointments/${id}/cancel`);
    reload();
  }

  return (
    <section>
      <h1 className="page-title">Мої записи</h1>
      {appointments.length === 0 && <p>У вас ще немає жодного запису.</p>}
      <table className="table">
        <thead>
          <tr>
            <th>Дата і час</th>
            <th>Лікар</th>
            <th>Причина</th>
            <th>Статус</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {appointments.map((a) => (
            <tr key={a.id} className={`row--${a.status}`}>
              <td>{formatSlot(a.slot_at)}</td>
              <td>
                {a.doctor_name}
                <br />
                <small>{a.specialization}</small>
              </td>
              <td>{a.reason || '—'}</td>
              <td>{STATUS_LABEL[a.status]}</td>
              <td>
                {a.status === 'booked' && (
                  <button className="btn btn--ghost" onClick={() => handleCancel(a.id)}>
                    Скасувати
                  </button>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
