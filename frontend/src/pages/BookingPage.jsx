import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { api } from '../api/client.js';

// Formats "2026-05-23T14:00:00.000Z" → "23.05.2026, 14:00".
function formatSlot(iso) {
  const d = new Date(iso);
  return d.toLocaleString('uk-UA', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export default function BookingPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [doctor, setDoctor] = useState(null);
  const [slots, setSlots] = useState([]);
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [reason, setReason] = useState('');
  const [error, setError] = useState(null);

  useEffect(() => {
    api.get(`/doctors/${id}`).then(({ data }) => {
      setDoctor(data.doctor);
      setSlots(data.slots);
    });
  }, [id]);

  async function handleBook() {
    setError(null);
    try {
      await api.post('/appointments', { slotId: selectedSlot, reason });
      navigate('/my-appointments');
    } catch (err) {
      setError(err.response?.data?.error || 'Не вдалося записатись');
    }
  }

  if (!doctor) return <p>Завантаження…</p>;

  return (
    <section className="booking">
      <h1 className="page-title">Запис до лікаря</h1>

      <div className="booking__doctor">
        <img src={doctor.photo_url} alt={doctor.full_name} />
        <div>
          <h2>{doctor.full_name}</h2>
          <p>{doctor.specialization}</p>
          <p>{doctor.bio}</p>
        </div>
      </div>

      <h3>Оберіть вільний час</h3>
      {slots.length === 0 && <p>На найближчі 14 днів вільних слотів немає.</p>}
      <div className="slot-grid">
        {slots.map((s) => (
          <button
            key={s.id}
            type="button"
            className={`slot ${selectedSlot === s.id ? 'slot--selected' : ''}`}
            onClick={() => setSelectedSlot(s.id)}
          >
            {formatSlot(s.slot_at)}
          </button>
        ))}
      </div>

      <label className="form__field">
        <span>Причина візиту (необов'язково)</span>
        <textarea
          rows="3"
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          placeholder="Опишіть скаргу або симптом"
        />
      </label>

      {error && <p className="form__error">{error}</p>}

      <button
        className="btn btn--primary btn--lg"
        disabled={!selectedSlot}
        onClick={handleBook}
      >
        Підтвердити запис
      </button>
    </section>
  );
}
