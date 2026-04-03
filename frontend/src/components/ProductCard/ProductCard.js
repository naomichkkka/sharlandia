import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../../context/CartContext';
import { useToast } from '../../context/ToastContext';
import { useFavorites } from '../../hooks/useFavorites';
import { API_ROOT } from '../../services/api';

const formatPrice = (value) => `${Number(value || 0).toLocaleString('ru-RU')} ₽`;

const ProductCard = ({ id, name, price, category, description, isPopular, image }) => {
  const navigate = useNavigate();
  const { isFavorite, toggleFavorite } = useFavorites();
  const favorite = isFavorite(id);

  const handleFavorite = (event) => {
    event.stopPropagation();
    toggleFavorite({ id, name, price, category, description, image, is_popular: isPopular });
  };

  return (
    <article
      className="product-card"
      role="link"
      tabIndex={0}
      onClick={() => navigate(`/product/${id}`)}
      onKeyDown={(event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          navigate(`/product/${id}`);
        }
      }}
    >
      {isPopular && <div className="product-card__badge">Хит праздников</div>}
      <button
        type="button"
        className={`product-card__favorite ${favorite ? 'product-card__favorite--active' : ''}`}
        onClick={handleFavorite}
        title={favorite ? 'Убрать из избранного' : 'Добавить в избранное'}
      >
        {favorite ? '♥' : '♡'}
      </button>
      {image ? (
        <div className="product-card__image-wrap">
          <img className="product-card__image" src={`${API_ROOT}/uploads/products/${image}`} alt={name} />
        </div>
      ) : (
        <div className="product-card__image-wrap product-card__image-wrap--placeholder">
          <span>Композиция</span>
        </div>
      )}
      <div className="product-card__body">
        <p className="product-card__category">{category}</p>
        <h3 className="product-card__name">{name}</h3>
        <p className="product-card__description">{description}</p>
      </div>
      <div className="product-card__bottom">
        <div className="product-card__price">
          <span className="product-card__price-value">{formatPrice(price)}</span>
          <span className="product-card__price-note">готовая композиция</span>
        </div>
        <ProductCardActions id={id} name={name} price={price} image={image} />
      </div>
    </article>
  );
};

const ProductCardActions = ({ id, name, price, image }) => {
  const { addItem, updateQty, removeItem, items } = useCart();
  const { showToast } = useToast();
  const inCart = items.find((product) => product.id === id);

  const increment = () => {
    if (inCart) {
      updateQty(id, inCart.qty + 1);
    } else {
      addItem({ id, name, price, qty: 1, image });
    }
    showToast('Товар добавлен в корзину.', { type: 'success' });
  };

  const decrement = () => {
    if (!inCart) return;
    if (inCart.qty <= 1) {
      removeItem(id);
    } else {
      updateQty(id, inCart.qty - 1);
    }
  };

  return (
    <div className="product-card__actions">
      <div className="product-card__action-left" />
      <div className="product-card__action-right">
        {inCart && (
          <div className="product-card__qty-controls" onClick={(event) => event.stopPropagation()}>
            <button
              type="button"
              className="btn btn--icon"
              onClick={(event) => {
                event.stopPropagation();
                decrement();
              }}
            >
              −
            </button>
            <div className="product-card__qty-display">{inCart.qty}</div>
            <button
              type="button"
              className="btn btn--icon"
              onClick={(event) => {
                event.stopPropagation();
                increment();
              }}
            >
              +
            </button>
          </div>
        )}
        <button
          type="button"
          className="btn btn--primary product-card__btn"
          onClick={(event) => {
            event.stopPropagation();
            increment();
          }}
        >
          В корзину
        </button>
      </div>
    </div>
  );
};

export default ProductCard;
