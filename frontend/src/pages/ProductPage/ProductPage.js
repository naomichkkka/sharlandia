import React, { useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useProducts } from '../../hooks/useProducts';
import { useCart } from '../../context/CartContext';
import { useToast } from '../../context/ToastContext';
import { API_ROOT } from '../../services/api';

const ProductPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { getProductById, products: allProducts, loading: productsLoading } = useProducts();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { addItem } = useCart();
  const { showToast } = useToast();

  const [modalOpen, setModalOpen] = useState(false);
  const [zoom, setZoom] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const panning = useRef(false);
  const lastPos = useRef({ x: 0, y: 0 });
  const containerRef = useRef(null);

  useEffect(() => {
    let mounted = true;

    const loadProduct = async () => {
      setLoading(true);
      setError(null);
      try {
        const cached = allProducts.find((item) => item.id === Number(id));
        if (cached) {
          setProduct(cached);
          setLoading(false);
          return;
        }

        const data = await getProductById(id);
        if (!mounted) return;

        if (data) {
          setProduct(data);
        } else {
          setError('Товар не найден');
        }
      } catch {
        if (mounted) {
          setError('Ошибка при загрузке товара');
        }
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    };

    if (id) {
      loadProduct();
    }

    return () => {
      mounted = false;
    };
  }, [id, getProductById, allProducts]);

  useEffect(() => {
    const onKey = (event) => {
      if (event.key === 'Escape' && modalOpen) {
        closeModal();
      }
    };

    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [modalOpen]);

  const closeModal = () => {
    setModalOpen(false);
    setZoom(1);
    setOffset({ x: 0, y: 0 });
  };

  const onWheel = (event) => {
    event.preventDefault();
    const delta = -event.deltaY * 0.001;
    setZoom((value) => Math.min(4, Math.max(1, +(value + delta).toFixed(3))));
  };

  const onPointerDown = (event) => {
    panning.current = true;
    lastPos.current = { x: event.clientX, y: event.clientY };
    try {
      containerRef.current?.setPointerCapture(event.pointerId);
    } catch {}
  };

  const onPointerMove = (event) => {
    if (!panning.current) return;
    const dx = event.clientX - lastPos.current.x;
    const dy = event.clientY - lastPos.current.y;
    lastPos.current = { x: event.clientX, y: event.clientY };
    setOffset((value) => ({ x: value.x + dx, y: value.y + dy }));
  };

  const onPointerUp = (event) => {
    panning.current = false;
    try {
      containerRef.current?.releasePointerCapture(event.pointerId);
    } catch {}
  };

  const handleAddToCart = () => {
    addItem({
      id: product.id,
      name: product.name,
      price: product.price,
      image: product.image_path || product.image,
      qty: 1
    });
    showToast('Товар добавлен в корзину', { type: 'success' });
  };

  const handleQuickOrder = () => {
    handleAddToCart();
    navigate('/cart');
  };

  if (loading || productsLoading) {
    return (
      <div className="page product-page">
        <div className="product-page__loading">
          <div className="loading-spinner"></div>
          <p>Загрузка товара...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="page product-page">
        <div className="product-page__error">
          <h2>Ошибка</h2>
          <p>{error}</p>
          <button className="btn btn--primary" onClick={() => navigate(-1)}>
            Вернуться назад
          </button>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="page product-page">
        <div className="product-page__error">
          <h2>Товар не найден</h2>
        </div>
      </div>
    );
  }

  const imageUrl = product.image_path || product.image
    ? `${API_ROOT}/uploads/products/${product.image_path || product.image}`
    : null;

  return (
    <div className="page product-page">
      <header className="page__header luxe-page-hero product-page__hero">
        <div className="luxe-page-hero__content">
          <span className="luxe-page-hero__eyebrow">{product.category || 'Композиция'}</span>
          <h2 className="page__title">{product.name}</h2>
        </div>
      </header>

      <div className="product-page__layout">
        <div className="product-page__gallery">
          {imageUrl ? (
            <img
              className="product-page__photo product-page__photo--main"
              src={imageUrl}
              alt={product.name}
              onClick={() => setModalOpen(true)}
              style={{ cursor: 'zoom-in' }}
            />
          ) : (
            <div className="product-page__photo product-page__photo--main product-page__photo--placeholder">
              <span>Изображение скоро появится</span>
            </div>
          )}
        </div>

        <div className="product-page__info">
          <div className="product-page__card">
            <div className="product-page__price-block">
              <span className="product-page__price">{Number(product.price).toLocaleString('ru-RU')} ₽</span>
              <span className="product-page__note">стоимость композиции, как на фото</span>
            </div>
            <button type="button" className="btn btn--primary product-page__btn-main" onClick={handleAddToCart}>
              В корзину
            </button>
            <button type="button" className="btn btn--ghost product-page__btn-secondary" onClick={handleQuickOrder}>
              Быстрый заказ
            </button>
            <p className="product-page__hint">
              Аккуратно подготовим заказ, согласуем доставку и поможем подобрать оформление под повод.
            </p>
          </div>

          <section className="product-page__section luxe-panel">
            <h3 className="product-page__section-title">Описание</h3>
            <p className="product-page__description">{product.description}</p>
          </section>

          <section className="product-page__section luxe-panel product-page__section--details">
            <h3 className="product-page__section-title">Идеально подойдёт для</h3>
            <div className="product-page__detail-grid">
              <span className="product-page__detail-chip">дня рождения</span>
              <span className="product-page__detail-chip">фотозоны</span>
              <span className="product-page__detail-chip">подарка-сюрприза</span>
              <span className="product-page__detail-chip">камерного праздника</span>
            </div>
          </section>

          {product.category && (
            <section className="product-page__section luxe-panel">
              <h3 className="product-page__section-title">Категория</h3>
              <span className="product-category-badge">{product.category}</span>
            </section>
          )}
        </div>
      </div>

      {modalOpen && imageUrl && (
        <div className="product-zoom-overlay" onClick={closeModal} role="dialog" aria-modal="true">
          <button className="product-zoom-close" type="button" onClick={closeModal} aria-label="Закрыть">×</button>
          <div
            className="product-zoom-container"
            onClick={(event) => event.stopPropagation()}
            onWheel={onWheel}
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            ref={containerRef}
          >
            <img
              className="product-zoom-image"
              src={imageUrl}
              alt={product.name}
              style={{ transform: `translate(${offset.x}px, ${offset.y}px) scale(${zoom})` }}
              draggable={false}
              onDoubleClick={() => {
                setZoom(1);
                setOffset({ x: 0, y: 0 });
              }}
            />
          </div>
          <div className="product-zoom-hint">
            Колесо мыши — зум, перетаскивание — перемещение, двойной клик — сброс.
          </div>
        </div>
      )}
    </div>
  );
};

export default ProductPage;
