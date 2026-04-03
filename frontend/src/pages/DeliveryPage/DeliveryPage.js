import React from 'react';
import { Link } from 'react-router-dom';

const DeliveryPage = () => {
  const deliveryMethods = [
    { title: 'Самовывоз', price: 'Бесплатно', time: 'В удобное для вас время', description: 'Заберите заказ самостоятельно из нашей студии без ожидания курьера.', tag: 'БЫСТРО' },
    { title: 'Курьерская доставка', price: 'от 300 ₽', time: 'В течение дня', description: 'Бережно привезем композицию по городу и передадим в идеальном виде.', tag: 'ГОРОД' },
    { title: 'Доставка по краю', price: 'от 800 ₽', time: 'По согласованию', description: 'Организуем отправку по Алтайскому краю в удобный интервал.', tag: 'КРАЙ' }
  ];

  const paymentMethods = ['Наличными при получении', 'Банковской картой', 'Онлайн-перевод', 'Безналичный расчет'];
  const faq = [
    { question: 'Как быстро доставят заказ?', answer: 'Самовывоз доступен в день заказа. Курьерская доставка по городу обычно выполняется в течение дня, а по краю согласовывается отдельно.' },
    { question: 'Можно ли заказать доставку ко времени?', answer: 'Да, при оформлении заказа можно указать желаемый интервал, и мы постараемся максимально точно его соблюсти.' },
    { question: 'Сколько держатся шары?', answer: 'Латексные шары обычно держатся 3-5 дней, а фольгированные — до двух недель. Мы используем составы, продлевающие срок службы.' },
    { question: 'Есть ли минимальная сумма заказа?', answer: 'Для доставки действует минимальная сумма 2000 ₽. Для самовывоза ограничений нет.' }
  ];

  return (
    <div className="page delivery-wow">
      <section className="delivery-wow__hero">
        <div className="delivery-wow__copy">
          <span className="delivery-wow__eyebrow">Сервис и логистика</span>
          <h1 className="delivery-wow__title">Доставка и оплата</h1>
          <p className="delivery-wow__text">Мы выстроили процесс так, чтобы композиции приехали вовремя, аккуратно и сохранили вау-эффект.</p>
          <div className="delivery-wow__chips">
            <span>бережная упаковка</span>
            <span>доставка ко времени</span>
            <span>прозрачная оплата</span>
          </div>
        </div>
        <div className="delivery-wow__scene" aria-hidden="true">
          <div className="hero-panel hero-panel--delivery">
            <div className="hero-panel__label">Условия сервиса</div>
            <div className="hero-panel__list">
              <div><strong>от 300 ₽</strong><span>по городу</span></div>
              <div><strong>2000 ₽</strong><span>минимум для доставки</span></div>
              <div><strong>9:00-21:00</strong><span>время работы студии</span></div>
            </div>
          </div>
        </div>
      </section>

      <section className="delivery-wow__section">
        <header className="delivery-wow__section-head">
          <span className="delivery-wow__eyebrow">Способы доставки</span>
          <h2>Выберите удобный формат</h2>
        </header>
        <div className="delivery-wow__methods">
          {deliveryMethods.map((method) => (
            <article key={method.title} className="delivery-wow__method">
              <span className="delivery-wow__tag">{method.tag}</span>
              <h3>{method.title}</h3>
              <p className="delivery-wow__price">{method.price}</p>
              <p className="delivery-wow__time">{method.time}</p>
              <p className="delivery-wow__desc">{method.description}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="delivery-wow__section delivery-wow__section--split">
        <div className="delivery-wow__panel">
          <header className="delivery-wow__section-head">
            <span className="delivery-wow__eyebrow">Оплата</span>
            <h2>Удобные способы</h2>
          </header>
          <div className="delivery-wow__payment">
            {paymentMethods.map((method) => <div key={method} className="delivery-wow__payment-item">{method}</div>)}
          </div>
        </div>
        <div className="delivery-wow__panel">
          <header className="delivery-wow__section-head">
            <span className="delivery-wow__eyebrow">Вопросы</span>
            <h2>Частые вопросы</h2>
          </header>
          <div className="delivery-wow__faq">
            {faq.map((item) => (
              <details key={item.question} className="delivery-wow__faq-item">
                <summary>{item.question}</summary>
                <p>{item.answer}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section className="delivery-wow__cta">
        <h3>Нужна помощь с выбором доставки?</h3>
        <p>Напишите нам, и мы подскажем лучший вариант под ваш адрес, бюджет и формат события.</p>
        <div className="delivery-wow__cta-actions">
          <Link to="/contacts" className="btn btn--primary">Связаться с нами</Link>
          <Link to="/catalog" className="btn btn--ghost">Перейти в каталог</Link>
        </div>
      </section>
    </div>
  );
};

export default DeliveryPage;
