import { Link } from 'react-router-dom';

export default function DoctorCard({ doctor }) {
  return (
    <article className="doctor-card">
      <img
        className="doctor-card__photo"
        src={doctor.photo_url}
        alt={doctor.full_name}
      />
      <div className="doctor-card__body">
        <h3 className="doctor-card__name">{doctor.full_name}</h3>
        <p className="doctor-card__spec">{doctor.specialization}</p>
        {doctor.room_number && (
          <p className="doctor-card__room">Кабінет №{doctor.room_number}</p>
        )}
        <Link to={`/doctors/${doctor.id}/book`} className="btn btn--primary">
          Записатися
        </Link>
      </div>
    </article>
  );
}
