import { useEffect, useState } from 'react';
import { api } from '../api/client.js';
import DoctorCard from '../components/DoctorCard.jsx';

export default function DoctorsPage() {
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/doctors')
      .then(({ data }) => setDoctors(data.doctors))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <p>Завантаження…</p>;

  return (
    <section>
      <h1 className="page-title">Наші лікарі</h1>
      <div className="doctor-grid">
        {doctors.map((d) => (
          <DoctorCard key={d.id} doctor={d} />
        ))}
      </div>
    </section>
  );
}
