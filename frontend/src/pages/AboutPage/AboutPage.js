import React from 'react';
import { Link } from 'react-router-dom';

const AboutPage = () => {
  const values = [
    { title: 'Собираем в день заказа', text: 'Композиции готовятся ближе к доставке, чтобы шарики выглядели максимально свежо.', sticker: 'СВЕЖО' },
    { title: 'Точное время доставки', text: 'Привозим аккуратно в согласованное окно, чтобы оформление было готово к началу события.', sticker: 'СРОКИ' },
    { title: 'Индивидуальный стиль', text: 'Подбираем палитру, масштаб и детали под ваш интерьер, повод и настроение.', sticker: 'СТИЛЬ' },
    { title: 'Живой сервис', text: 'Говорим простым языком, быстро отвечаем и предлагаем решения без лишней бюрократии.', sticker: 'ЗАБОТА' },
  ];

  const numbers = [
    { value: '6 000+', label: 'клиентов' },
    { value: '1 200+', label: 'оформленных мероприятий' },
    { value: '30 000+', label: 'подготовленных шаров' },
    { value: '12', label: 'лет опыта' },
  ];

  const process = ['Вы рассказываете повод и желаемый стиль', 'Мы предлагаем концепцию и смету', 'Подготавливаем декор и доставляем ко времени'];

  return (
    <div className="page about-wow">
      <section className="about-wow__hero">
        <div className="about-wow__copy">
          <span className="about-wow__eyebrow">О студии</span>
          <h1 className="about-wow__title">Шарландия — это команда, которая превращает обычные встречи в праздник</h1>
          <p className="about-wow__text">
            Мы работаем с днями рождения, выписками, фотозонами, семейными и корпоративными событиями.
            Наша цель — сделать оформление красивым, живым и удобным для вас по срокам и бюджету.
          </p>
          <div className="about-wow__actions">
            <Link to="/catalog" className="btn btn--primary">Смотреть каталог</Link>
            <Link to="/contacts" className="btn btn--ghost">Обсудить проект</Link>
          </div>
        </div>
        <div className="about-wow__scene" aria-hidden="true">
          <div className="hero-panel hero-panel--about">
            <div className="hero-panel__label">Студия в цифрах</div>
            <div className="hero-panel__list">
              <div><strong>12 лет</strong><span>опыта в оформлении</span></div>
              <div><strong>6 000+</strong><span>клиентов доверили нам праздник</span></div>
              <div><strong>1 200+</strong><span>оформленных событий</span></div>
            </div>
          </div>
        </div>
      </section>

      <section className="about-wow__section">
        <header className="about-wow__section-head">
          <span className="about-wow__eyebrow">Почему мы</span>
          <h2 className="about-wow__section-title">Ценности, на которых строится наша работа</h2>
        </header>
        <div className="about-wow__value-grid">
          {values.map((item) => (
            <article key={item.title} className="about-wow__value-card">
              <span className="about-wow__sticker">{item.sticker}</span>
              <h3>{item.title}</h3>
              <p>{item.text}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="about-wow__section">
        <header className="about-wow__section-head">
          <span className="about-wow__eyebrow">Студия в цифрах</span>
          <h2 className="about-wow__section-title">Результаты, которыми мы гордимся</h2>
        </header>
        <div className="about-wow__stats-grid">
          {numbers.map((item) => (
            <div key={item.label} className="about-wow__stat">
              <span className="about-wow__stat-value">{item.value}</span>
              <span className="about-wow__stat-label">{item.label}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="about-wow__story">
        <div className="about-wow__story-card">
          <span className="about-wow__eyebrow">Как мы работаем</span>
          <h2 className="about-wow__section-title">Простой и понятный процесс</h2>
          <div className="about-wow__steps">
            {process.map((step, index) => (
              <div key={step} className="about-wow__step">
                <span className="about-wow__step-number">0{index + 1}</span>
                <p>{step}</p>
              </div>
            ))}
          </div>
        </div>
        <div className="about-wow__cta">
          <span className="about-wow__eyebrow">Готовы начать?</span>
          <h3>Подберем оформление под ваш праздник</h3>
          <p>Напишите нам, и мы предложим несколько вариантов по стилю, палитре и бюджету.</p>
          <div className="about-wow__actions">
            <Link to="/contacts" className="btn btn--primary">Связаться</Link>
            <Link to="/catalog" className="btn btn--ghost">Открыть каталог</Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default AboutPage;
