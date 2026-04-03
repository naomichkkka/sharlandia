import React, { useMemo, useState } from 'react';
import { useProducts } from '../../hooks';
import ProductCard from '../../components/ProductCard/ProductCard';
import CategoryFilter from '../../components/CategoryFilter/CategoryFilter';

const getProductWord = (count) => {
  const n = Math.abs(count) % 100;
  const n1 = n % 10;
  if (n > 10 && n < 20) return 'позиций';
  if (n1 > 1 && n1 < 5) return 'позиции';
  if (n1 === 1) return 'позиция';
  return 'позиций';
};

const CatalogPage = () => {
  const { products, categories, loading, error } = useProducts();
  const [activeCategory, setActiveCategory] = useState(null);
  const [sortMode, setSortMode] = useState('popular');

  const visibleProducts = useMemo(() => {
    let list = activeCategory ? products.filter((item) => item.category === activeCategory) : [...products];
    if (sortMode === 'price_asc') list = [...list].sort((a, b) => Number(a.price) - Number(b.price));
    else if (sortMode === 'price_desc') list = [...list].sort((a, b) => Number(b.price) - Number(a.price));
    else if (sortMode === 'name') list = [...list].sort((a, b) => (a.name || '').localeCompare(b.name || '', 'ru'));
    else list = [...list].sort((a, b) => Number(b.is_popular) - Number(a.is_popular));
    return list;
  }, [products, activeCategory, sortMode]);

  if (loading) return <section className="catalog catalog-wow"><header className="catalog-wow__hero"><div className="catalog-wow__copy"><span className="catalog-wow__eyebrow">Каталог</span><h1 className="catalog-wow__title">Собираем настроение в каждом наборе</h1></div></header><div className="catalog-wow__state"><div className="loading-spinner"></div><p>Загружаем подборку композиций...</p></div></section>;
  if (error) return <section className="catalog catalog-wow"><header className="catalog-wow__hero"><div className="catalog-wow__copy"><span className="catalog-wow__eyebrow">Каталог</span><h1 className="catalog-wow__title">Собираем настроение в каждом наборе</h1></div></header><div className="catalog-wow__state catalog-wow__state--error"><p>{error}</p><button className="btn btn--primary" onClick={() => window.location.reload()}>Обновить страницу</button></div></section>;
  if (!products.length) return <section className="catalog catalog-wow"><header className="catalog-wow__hero"><div className="catalog-wow__copy"><span className="catalog-wow__eyebrow">Каталог</span><h1 className="catalog-wow__title">Каталог временно пуст</h1><p className="catalog-wow__subtitle">Мы уже добавляем новые композиции. Загляните чуть позже.</p></div></header></section>;

  return (
    <section className="catalog catalog-wow">
      <header className="catalog-wow__hero">
        <div className="catalog-wow__copy">
          <span className="catalog-wow__eyebrow">Каталог</span>
          <h1 className="catalog-wow__title">Выберите композицию под ваш праздник</h1>
          <p className="catalog-wow__subtitle">В каталоге собраны готовые наборы, фотозоны и акцентные элементы для камерных и ярких событий.</p>
        </div>
        <div className="catalog-wow__scene" aria-hidden="true">
          <div className="hero-panel hero-panel--catalog">
            <div className="hero-panel__label">Быстрая навигация</div>
            <div className="hero-panel__list">
              <div><strong>{products.length}</strong><span>позиций в каталоге</span></div>
              <div><strong>{categories.length}</strong><span>основных категорий</span></div>
              <div><strong>Хиты</strong><span>сначала наверху</span></div>
            </div>
          </div>
        </div>
      </header>

      <div className="catalog-wow__toolbar">
        <CategoryFilter categories={categories} activeCategory={activeCategory} onChange={setActiveCategory} />
        <div className="catalog-wow__meta">
          <span className="catalog-wow__count">{visibleProducts.length} {getProductWord(visibleProducts.length)}</span>
          <div className="catalog-wow__controls">
            <select className="input" value={sortMode} onChange={(event) => setSortMode(event.target.value)}>
              <option value="popular">Сначала популярные</option>
              <option value="price_asc">Цена: по возрастанию</option>
              <option value="price_desc">Цена: по убыванию</option>
              <option value="name">По названию</option>
            </select>
            {activeCategory && <button type="button" className="catalog-wow__reset" onClick={() => setActiveCategory(null)}>Сбросить фильтр</button>}
          </div>
        </div>
      </div>

      <div className="catalog-wow__grid">
        {visibleProducts.map((item) => (
          <ProductCard key={item.id} id={item.id} name={item.name} price={item.price} category={item.category} description={item.description} image={item.image_path || item.image} isPopular={Number(item.is_popular) || item.popular || item.isPopular || item.badge} />
        ))}
      </div>

      {visibleProducts.length === 0 && activeCategory && <div className="catalog-wow__state">В категории «{activeCategory}» пока нет товаров.</div>}
    </section>
  );
};

export default CatalogPage;
