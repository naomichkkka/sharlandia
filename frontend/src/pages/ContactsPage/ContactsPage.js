import React, { useState } from 'react';
import { useToast } from '../../context/ToastContext';

const socialLinks = [
  { label: 'ВКонтакте', href: 'https://vk.com/' },
  { label: 'Телеграм', href: 'https://t.me/' },
  { label: 'Инстаграм', href: 'https://www.instagram.com/' },
  { label: 'Вотсап', href: 'https://wa.me/79628142428' }
];

const ContactsPage = () => {
  const { showToast } = useToast();
  const [formData, setFormData] = useState({ name: '', email: '', phone: '', message: '' });
  const [sending, setSending] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.message.trim()) {
      showToast('Заполните обязательные поля', { type: 'error' });
      return;
    }
    setSending(true);
    setTimeout(() => {
      showToast('Сообщение отправлено! Мы свяжемся с вами в ближайшее время.', { type: 'success' });
      setFormData({ name: '', email: '', phone: '', message: '' });
      setSending(false);
    }, 1000);
  };

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  return (
    <div className="page contacts-wow">
      <section className="contacts-wow__hero">
        <div className="contacts-wow__copy">
          <span className="contacts-wow__eyebrow">Связь со студией</span>
          <h1 className="contacts-wow__title">Контакты Шарландии</h1>
          <p className="contacts-wow__text">
            Напишите нам любым удобным способом: поможем выбрать композицию, подскажем по доставке
            и соберем оформление под ваш праздник.
          </p>
          <div className="contacts-wow__pills">
            <span>ежедневно 9:00-21:00</span>
            <span>ответ в мессенджерах</span>
            <span>проекты под бюджет</span>
          </div>
        </div>
        <div className="contacts-wow__scene" aria-hidden="true">
          <div className="hero-panel hero-panel--contacts">
            <div className="hero-panel__label">Быстрые контакты</div>
            <div className="hero-panel__list">
              <div><strong>+7 (962) 814-24-28</strong><span>основной номер</span></div>
              <div><strong>9:00-21:00</strong><span>ежедневно без выходных</span></div>
              <div><strong>Барнаул</strong><span>ул. Шумакова, 14</span></div>
            </div>
          </div>
        </div>
      </section>

      <section className="contacts-wow__grid">
        <article className="contacts-wow__feature contacts-wow__feature--studio">
          <span className="contacts-wow__feature-label">Студия</span>
          <h3>Самовывоз и личная консультация</h3>
          <p className="contacts-wow__feature-main">г. Барнаул, ул. Шумакова, д. 14</p>
          <p className="contacts-wow__feature-note">Ежедневно с 9:00 до 21:00</p>
        </article>

        <article className="contacts-wow__feature contacts-wow__feature--connect">
          <span className="contacts-wow__feature-label">Связь</span>
          <h3>Свяжитесь с нами напрямую</h3>
          <div className="contacts-wow__contact-list">
            <a href="tel:+79628142428">+7 (962) 814-24-28</a>
            <a href="tel:+79635332858">+7 (963) 533-28-58</a>
            <a href="mailto:sharik22@mail.ru">sharik22@mail.ru</a>
            <a href="mailto:ordersharik22@mail.ru">ordersharik22@mail.ru</a>
          </div>
        </article>

        <article className="contacts-wow__channels">
          <div className="contacts-wow__channels-head">
            <span className="contacts-wow__feature-label">Мессенджеры и соцсети</span>
            <p>Выберите удобный канал, если хотите обсудить заказ быстрее.</p>
          </div>
          <div className="contacts-wow__social">
            {socialLinks.map((item) => (
              <a key={item.label} href={item.href} className="contacts-wow__social-link" target="_blank" rel="noreferrer">
                {item.label}
              </a>
            ))}
          </div>
        </article>
      </section>

      <section className="contacts-wow__content">
        <div className="contacts-wow__panel">
          <header className="contacts-wow__panel-head">
            <span className="contacts-wow__eyebrow">Форма связи</span>
            <h2>Напишите нам</h2>
          </header>
          <p className="contacts-wow__panel-text">Опишите повод, желаемые цвета и дату события. Мы предложим несколько вариантов оформления.</p>
          <form className="contacts-wow__form" onSubmit={handleSubmit}>
            <div className="form-field"><label htmlFor="name">Имя *</label><input id="name" name="name" type="text" className="input" value={formData.name} onChange={handleChange} placeholder="Ваше имя" required /></div>
            <div className="form-field"><label htmlFor="email">Эл. почта</label><input id="email" name="email" type="email" className="input" value={formData.email} onChange={handleChange} placeholder="example@mail.ru" /></div>
            <div className="form-field"><label htmlFor="phone">Телефон</label><input id="phone" name="phone" type="tel" className="input" value={formData.phone} onChange={handleChange} placeholder="+7 (999) 123-45-67" /></div>
            <div className="form-field"><label htmlFor="message">Сообщение *</label><textarea id="message" name="message" className="input" value={formData.message} onChange={handleChange} placeholder="Опишите ваш праздник..." rows={5} required /></div>
            <button type="submit" className="btn btn--primary" disabled={sending}>{sending ? 'Отправка...' : 'Отправить сообщение'}</button>
          </form>
        </div>
        <div className="contacts-wow__map">
          <header className="contacts-wow__panel-head">
            <span className="contacts-wow__eyebrow">Как нас найти</span>
            <h2>Маршрут до студии</h2>
          </header>
          <iframe src="https://yandex.ru/map-widget/v1/?um=constructor%3Aab1717f4dc4b0dcf7d601743715454edde812daefad57322acecf1f13050954e&amp;source=constructor" width="100%" height="500" frameBorder="0" title="Карта проезда" />
        </div>
      </section>
    </div>
  );
};

export default ContactsPage;
