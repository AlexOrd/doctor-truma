import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    fullName: '',
    email: '',
    phone: '',
    password: '',
  });
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  function update(field) {
    return (e) => setForm({ ...form, [field]: e.target.value });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      await register(form);
      navigate('/doctors');
    } catch (err) {
      setError(err.response?.data?.error || 'Помилка реєстрації');
    } finally {
      setLoading(false);
    }
  }

  return (
    <form className="form" onSubmit={handleSubmit}>
      <h1 className="form__title">Реєстрація пацієнта</h1>

      <label className="form__field">
        <span>ПІБ</span>
        <input value={form.fullName} onChange={update('fullName')} required />
      </label>

      <label className="form__field">
        <span>Email</span>
        <input
          type="email"
          value={form.email}
          onChange={update('email')}
          required
        />
      </label>

      <label className="form__field">
        <span>Телефон</span>
        <input
          type="tel"
          value={form.phone}
          onChange={update('phone')}
          placeholder="+380…"
        />
      </label>

      <label className="form__field">
        <span>Пароль</span>
        <input
          type="password"
          value={form.password}
          onChange={update('password')}
          required
          minLength={6}
        />
      </label>

      {error && <p className="form__error">{error}</p>}

      <button className="btn btn--primary" disabled={loading}>
        {loading ? 'Зачекайте…' : 'Створити обліковий запис'}
      </button>
    </form>
  );
}
