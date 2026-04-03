import React, { useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useProducts } from '../../hooks';
import ProductCard from '../../components/ProductCard/ProductCard';
import reviewAfanasyevaYuliya from '../../assets/reviews/afanasyevayuliya.jpg';
import reviewCaxarUlia from '../../assets/reviews/caxar.ulia.jpg';
import reviewDashulia from '../../assets/reviews/dashuliagogul.jpg';
import reviewMarina from '../../assets/reviews/marina_hlebnikova_.jpg';
import reviewMarysyabel from '../../assets/reviews/marysyabel.jpg';
import reviewNastena from '../../assets/reviews/nastena_7277.jpg';
import reviewVelviktorovna from '../../assets/reviews/velviktorovna.jpg';

const HomePage = () => {
  const navigate = useNavigate();
  const reviewsRef = useRef(null);
  const isDraggingReviewsRef = useRef(false);
  const reviewsDragStartXRef = useRef(0);
  const reviewsDragScrollLeftRef = useRef(0);
  const { products, categories } = useProducts();
  const popularProducts = products.filter((product) => Number(product.is_popular)).slice(0, 4);

  const vibeCards = [
    {
      title: 'Детский праздник',
      text: 'Яркие связки, любимые цвета, цифры и персонажи. Все выглядит живо и фотогенично.',
      sticker: 'ДЕТИ',
      accent: 'home-wow__vibe-card--pink',
    },
    {
      title: 'Семейный вечер',
      text: 'Мягкие оттенки и аккуратный объем для теплой атмосферы дома или в ресторане.',
      sticker: 'УЮТ',
      accent: 'home-wow__vibe-card--peach',
    },
    {
      title: 'Сюрприз и вау-эффект',
      text: 'Собираем композиции, которые моментально создают настроение и запоминаются гостям.',
      sticker: 'ВАУ',
      accent: 'home-wow__vibe-card--blue',
    },
  ];

  const reviews = [
    {
      name: '@marysyabel',
      event: 'отзыв из Instagram',
      text: '«С вами уже столько лет, что даже не считаю — и каждый раз всё идеально!! За это время сделали вместе уже кучу праздников, и ни разу не подвели! Всегда всё стильно, аккуратно и с душой!) Этот первый день рождения получился особенно нежным, спасибо за красоту и атмосферу!! Светочкины работы — любовь на всю жизнь!»',
      image: reviewMarysyabel,
      tone: 'home-wow__review-photo--peach',
    },
    {
      name: '@nastena_7277',
      event: 'отзыв из Instagram',
      text: '«Спасибо большое за оформление нашего праздника! Всё было выполнено аккуратно, ярко и со вкусом. Отдельно хочется отметить композицию со Свинкой Пеппой — Аришка была в полном восторге и не отходила от неё 😊 Гости тоже оценили оформление. Обязательно будем обращаться к вам снова»',
      image: reviewNastena,
      tone: 'home-wow__review-photo--blue',
    },
    {
      name: '@afanasyevayuliya',
      event: 'отзыв из Instagram',
      text: '«Очень довольна заказом. Шар получился именно таким, как хотелось. Идеально вписался в атмосферу праздника и фотосессию. Спасибо»',
      image: reviewAfanasyevaYuliya,
      tone: 'home-wow__review-photo--blue',
    },
    {
      name: '@caxar.ulia',
      event: 'отзыв из Instagram',
      text: '«Я влюбилась в эти шарики 🥹💔 Такие милые, прям нежность! Всё идеально подошло под моё настроение и фотки получились просто 🔥»',
      image: reviewCaxarUlia,
      tone: 'home-wow__review-photo--peach',
    },
    {
      name: '@marina_hlebnikova_',
      event: 'отзыв из Instagram',
      text: '«Я конечно ждала красиво… но чтобы НАСТОЛЬКО!!!!!Этот шар главный герой вечера честно! Все фоткались с ним больше, чем со мной))))Спасибо Света Вы сделали праздник!»',
      image: reviewMarina,
      tone: 'home-wow__review-photo--pink',
    },
    {
      name: '@velviktorovna',
      event: 'отзыв из Instagram',
      text: '«Очень эстетичная и продуманная композиция. Всё выглядело гармонично и уместно в интерьере, отлично дополнило фотосессию. Отдельно хочу отметить качество — несмотря на то, что шары пережили дорогу с фотосессии домой, они долго сохраняли форму и внешний вид. Ценю аккуратность исполнения и внимание к деталям — результат полностью оправдал ожидания.»',
      image: reviewVelviktorovna,
      tone: 'home-wow__review-photo--pink',
    },
    {
      name: '@dashuliagogul',
      event: 'отзыв из Instagram',
      text: '«Спасибо огро-оомное за оформление праздника для нашей доченьки) 💜 Всё получилось очень красиво, прям фотозона настоящая, наша принцесса была в полном восторге) Очень приятно, когда всё сделано аккуратно и с душой!»',
      image: reviewDashulia,
      tone: 'home-wow__review-photo--blue',
    },
  ];

  const steps = [
    'Пишете повод, дату и примерный бюджет',
    'Мы отправляем идеи и собираем вариант под ваш стиль',
    'Готовим заказ и доставляем ко времени',
  ];

  const highlights = [
    'доставка ко времени',
    'готовые наборы и индивидуальные проекты',
    'пастель и яркие палитры',
    'оформление дома, зала и фотозоны',
  ];

  const orderTimeline = [
    {
      title: 'Заявка',
      text: 'Пишете нам повод, дату, пожелания по цветам и примерный бюджет.',
    },
    {
      title: 'Согласование',
      text: 'Предлагаем варианты, уточняем детали и утверждаем финальную композицию.',
    },
    {
      title: 'Сборка',
      text: 'Готовим заказ в студии, проверяем шары, упаковку и внешний вид.',
    },
    {
      title: 'Доставка',
      text: 'Привозим заказ ко времени или подготавливаем аккуратный самовывоз.',
    },
  ];

  const scrollReviews = (direction) => {
    if (!reviewsRef.current) {
      return;
    }

    const amount = Math.round(reviewsRef.current.clientWidth * 0.82);
    reviewsRef.current.scrollBy({
      left: direction * amount,
      behavior: 'smooth',
    });
  };

  const handleReviewsMouseDown = (event) => {
    if (!reviewsRef.current) {
      return;
    }

    isDraggingReviewsRef.current = true;
    reviewsRef.current.classList.add('home-wow__reviews--dragging');
    reviewsDragStartXRef.current = event.pageX - reviewsRef.current.offsetLeft;
    reviewsDragScrollLeftRef.current = reviewsRef.current.scrollLeft;
  };

  const handleReviewsMouseMove = (event) => {
    if (!isDraggingReviewsRef.current || !reviewsRef.current) {
      return;
    }

    event.preventDefault();
    const x = event.pageX - reviewsRef.current.offsetLeft;
    const walk = x - reviewsDragStartXRef.current;
    reviewsRef.current.scrollLeft = reviewsDragScrollLeftRef.current - walk;
  };

  const stopReviewsDragging = () => {
    if (!reviewsRef.current) {
      return;
    }

    isDraggingReviewsRef.current = false;
    reviewsRef.current.classList.remove('home-wow__reviews--dragging');
  };

  return (
    <div className="page home-wow">
      <section className="home-wow__hero">
        <div className="home-wow__hero-copy">
          <span className="home-wow__eyebrow">Студия воздушных шаров</span>
          <h1 className="home-wow__title">Праздник начинается с первого взгляда</h1>
          <p className="home-wow__text">
            Собираем композиции из шаров для дней рождения, выписки, семейных ужинов и фотозон.
            Делаем красиво, быстро и с живой подачей, чтобы у события сразу появилось настроение.
          </p>
          <div className="home-wow__actions">
            <button type="button" className="btn btn--primary" onClick={() => navigate('/catalog')}>
              Открыть каталог
            </button>
            <button type="button" className="btn btn--ghost" onClick={() => navigate('/contacts')}>
              Обсудить оформление
            </button>
          </div>
          <div className="home-wow__chips">
            {highlights.map((item) => (
              <span key={item} className="home-wow__chip">
                {item}
              </span>
            ))}
          </div>
        </div>

        <div className="home-wow__hero-scene" aria-hidden="true">
          <div className="home-wow__scene-ribbon home-wow__scene-ribbon--left" />
          <div className="home-wow__scene-ribbon home-wow__scene-ribbon--right" />
          <div className="home-wow__scene-badge">Студия праздника</div>

          <div className="home-wow__scene-grid">
            <article className="home-wow__scene-tile home-wow__scene-tile--main">
              <span className="home-wow__scene-kicker">Фирменный стиль</span>
              <strong>Наборы под ваш повод</strong>
              <p>Детский день рождения, выписка, семейный ужин или вау-сюрприз.</p>
            </article>

            <article className="home-wow__scene-tile">
              <span className="home-wow__scene-kicker">Подбор цвета</span>
              <strong>Палитра за 30 минут</strong>
            </article>

            <article className="home-wow__scene-tile">
              <span className="home-wow__scene-kicker">Быстро</span>
              <strong>Сборка в день заказа</strong>
            </article>

            <article className="home-wow__scene-tile">
              <span className="home-wow__scene-kicker">Доставка</span>
              <strong>Привозим ко времени</strong>
            </article>
          </div>
        </div>
      </section>

      <section className="home-wow__vibes">
        {vibeCards.map((card) => (
          <article key={card.title} className={`home-wow__vibe-card ${card.accent}`}>
            <span className="home-wow__sticker">{card.sticker}</span>
            <h3>{card.title}</h3>
            <p>{card.text}</p>
          </article>
        ))}
      </section>

      <section className="home-wow__section home-wow__section--reviews">
        <header className="home-wow__section-head home-wow__section-head--row">
          <div>
            <span className="home-wow__eyebrow">Отзывы</span>
            <h2 className="home-wow__section-title">Что говорят клиенты после праздника</h2>
          </div>
          <div className="home-wow__reviews-actions">
            <div className="home-wow__reviews-nav" aria-label="Прокрутка отзывов">
              <button
                type="button"
                className="home-wow__reviews-btn"
                onClick={() => scrollReviews(-1)}
                aria-label="Предыдущий отзыв"
              >
                ‹
              </button>
              <button
                type="button"
                className="home-wow__reviews-btn"
                onClick={() => scrollReviews(1)}
                aria-label="Следующий отзыв"
              >
                ›
              </button>
            </div>
            <button type="button" className="home-wow__link" onClick={() => navigate('/contacts')}>
              Оставить запрос
            </button>
          </div>
        </header>

        <div
          ref={reviewsRef}
          className="home-wow__reviews"
          onMouseDown={handleReviewsMouseDown}
          onMouseMove={handleReviewsMouseMove}
          onMouseUp={stopReviewsDragging}
          onMouseLeave={stopReviewsDragging}
        >
          {reviews.map((review) => (
            <article key={`${review.name}-${review.event}`} className="home-wow__review-card">
              <div className={`home-wow__review-photo ${review.tone}`}>
                {review.image ? (
                  <img src={review.image} alt={review.name} className="home-wow__review-image" />
                ) : (
                  <span>Фото клиента</span>
                )}
              </div>
              <div className="home-wow__review-content">
                <div className="home-wow__review-meta">
                  <strong>{review.name}</strong>
                  <span>{review.event}</span>
                </div>
                <p>{review.text}</p>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="home-wow__section home-wow__section--timeline">
        <header className="home-wow__section-head">
          <span className="home-wow__eyebrow">Как проходит заказ</span>
          <h2 className="home-wow__section-title">От заявки до доставки без лишней суеты</h2>
        </header>

        <div className="home-wow__timeline">
          {orderTimeline.map((item, index) => (
            <article key={item.title} className="home-wow__timeline-item">
              <span className="home-wow__timeline-number">0{index + 1}</span>
              <h3>{item.title}</h3>
              <p>{item.text}</p>
            </article>
          ))}
        </div>
      </section>

      {categories.length > 0 && (
        <section className="home-wow__section">
          <header className="home-wow__section-head">
            <span className="home-wow__eyebrow">Категории</span>
            <h2 className="home-wow__section-title">Выберите формат оформления</h2>
          </header>
          <div className="home-wow__category-grid">
            {categories.slice(0, 8).map((category) => (
              <button key={category} type="button" className="home-wow__category" onClick={() => navigate('/catalog')}>
                <span className="home-wow__category-dot" />
                <span>{category}</span>
              </button>
            ))}
          </div>
        </section>
      )}

      {popularProducts.length > 0 && (
        <section className="home-wow__section">
          <header className="home-wow__section-head home-wow__section-head--row">
            <div>
              <span className="home-wow__eyebrow">Популярное</span>
              <h2 className="home-wow__section-title">Композиции, которые выбирают чаще всего</h2>
            </div>
            <button type="button" className="home-wow__link" onClick={() => navigate('/catalog')}>
              Смотреть все
            </button>
          </header>
          <div className="home-wow__products">
            {popularProducts.map((item) => (
              <ProductCard
                key={item.id}
                id={item.id}
                name={item.name}
                price={item.price}
                category={item.category}
                description={item.description}
                image={item.image_path}
                isPopular={Number(item.is_popular)}
              />
            ))}
          </div>
        </section>
      )}

      <section className="home-wow__story">
        <div className="home-wow__story-card">
          <span className="home-wow__eyebrow">Как мы работаем</span>
          <h2 className="home-wow__section-title">Быстро, понятно, без сложных согласований</h2>
          <div className="home-wow__steps">
            {steps.map((step, index) => (
              <div key={step} className="home-wow__step">
                <span className="home-wow__step-number">0{index + 1}</span>
                <p>{step}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="home-wow__cta">
          <span className="home-wow__eyebrow">Быстрый старт</span>
          <h3>Нужен набор уже сегодня?</h3>
          <p>Напишите нам, и мы предложим несколько вариантов под ваш повод и бюджет.</p>
          <div className="home-wow__actions">
            <Link to="/contacts" className="btn btn--primary">
              Связаться
            </Link>
            <Link to="/catalog" className="btn btn--ghost">
              Выбрать в каталоге
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default HomePage;
