import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { useToast } from '../../context/ToastContext';

const AuthPage = () => {
  const [mode, setMode] = useState('login');
  const [formData, setFormData] = useState({ name: '', email: '', password: '' });
  const [loading, setLoading] = useState(false);

  const { login, register, isAuthenticated, isLoading, error, clearError } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    if (isAuthenticated) {
      const from = location.state?.from?.pathname || '/profile';
      navigate(from, { replace: true });
    }
  }, [isAuthenticated, navigate, location]);

  useEffect(() => {
    clearError();
    setFormData({ name: '', email: '', password: '' });
  }, [mode, clearError]);

  const handleInputChange = (event) => {
    const { name, value } = event.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);
    clearError();

    const result =
      mode === 'login'
        ? await login(formData.email, formData.password)
        : await register(formData.name, formData.email, formData.password);

    setLoading(false);

    if (result.success) {
      showToast(mode === 'login' ? 'Добро пожаловать!' : 'Аккаунт создан!', { type: 'success' });
      navigate(location.state?.from?.pathname || '/profile', { replace: true });
      return;
    }

    showToast(result.error || 'Произошла ошибка', { type: 'error' });
  };

  return (
    <div className="page auth-wow">
      <section className="auth-wow__hero">
        <div className="auth-wow__intro">
          <span className="auth-wow__eyebrow">Личный кабинет</span>
          <h1 className="auth-wow__title">
            {mode === 'login' ? 'Вход в аккаунт' : 'Создайте профиль для быстрых заказов'}
          </h1>
          <p className="auth-wow__text">
            {mode === 'login'
              ? 'Войдите, чтобы смотреть историю заказов, возвращаться к избранному и повторять оформленные композиции без лишних шагов.'
              : 'Регистрация откроет быстрый доступ к заказам, сохраненным вариантам и удобному оформлению доставки в будущем.'}
          </p>
        </div>
      </section>

      <section className="auth-wow__card">
        <div className="auth-wow__tabs">
          <button
            type="button"
            className={`auth-wow__tab ${mode === 'login' ? 'auth-wow__tab--active' : ''}`}
            onClick={() => setMode('login')}
            disabled={loading}
          >
            Вход
          </button>
          <button
            type="button"
            className={`auth-wow__tab ${mode === 'register' ? 'auth-wow__tab--active' : ''}`}
            onClick={() => setMode('register')}
            disabled={loading}
          >
            Регистрация
          </button>
        </div>

        <div className="auth-wow__form-head">
          <h2>{mode === 'login' ? 'Рады видеть снова' : 'Создание аккаунта'}</h2>
          <p>
            {mode === 'login'
              ? 'Введите почту и пароль, чтобы продолжить оформление и управление заказами.'
              : 'Заполните короткую форму, и профиль будет готов за минуту.'}
          </p>
        </div>

        {isLoading || loading ? (
          <div className="auth-wow__loading">
            <div className="loading-spinner"></div>
            <p>{mode === 'login' ? 'Выполняем вход...' : 'Создаем аккаунт...'}</p>
          </div>
        ) : (
          <form className="auth-wow__form" onSubmit={handleSubmit}>
            {mode === 'register' && (
              <div className="form-field">
                <label htmlFor="name">Имя</label>
                <input
                  id="name"
                  name="name"
                  type="text"
                  className="input"
                  value={formData.name}
                  onChange={handleInputChange}
                  placeholder="Ваше имя"
                  required
                  minLength={2}
                />
              </div>
            )}

            <div className="form-field">
              <label htmlFor="email">Эл. почта</label>
              <input
                id="email"
                name="email"
                type="email"
                className="input"
                value={formData.email}
                onChange={handleInputChange}
                placeholder="example@mail.ru"
                required
              />
            </div>

            <div className="form-field">
              <label htmlFor="password">Пароль</label>
              <input
                id="password"
                name="password"
                type="password"
                className="input"
                value={formData.password}
                onChange={handleInputChange}
                placeholder="Минимум 4 символа"
                required
                minLength={4}
              />
            </div>

            {error && <div className="auth-wow__error">{error}</div>}

            <button type="submit" className="btn btn--primary auth-wow__submit" disabled={loading}>
              {mode === 'login' ? 'Войти' : 'Создать аккаунт'}
            </button>
          </form>
        )}
      </section>
    </div>
  );
};

export default AuthPage;
