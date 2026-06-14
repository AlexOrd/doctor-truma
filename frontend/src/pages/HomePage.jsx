import { Link } from 'react-router-dom';

export default function HomePage() {
  return (
    <section className="hero">
      <h1 className="hero__title">Запис на прийом до лікаря-травматолога онлайн</h1>
      <p className="hero__lead">
        Doctor-Truma — інформаційна система, що дозволяє пацієнту самостійно
        обрати зручний час для відвідування лікаря і відмовитись від нього у
        декілька кліків.
      </p>
      <div className="hero__actions">
        <Link to="/doctors" className="btn btn--primary btn--lg">
          Переглянути лікарів
        </Link>
        <Link to="/register" className="btn btn--ghost btn--lg">
          Створити обліковий запис
        </Link>
      </div>
    </section>
  );
}
