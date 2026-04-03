import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../../context/CartContext';

const FloatingCart = () => {
  const navigate = useNavigate();
  const { items } = useCart();
  const total = items ? items.reduce((sum, item) => sum + (item.qty || 0), 0) : 0;

  return (
    <button
      type="button"
      className="floating-cart"
      onClick={() => navigate('/cart')}
      aria-label="Открыть корзину"
    >
      <span className="floating-cart__icon" aria-hidden="true">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="9" cy="20" r="1.6" />
          <circle cx="18" cy="20" r="1.6" />
          <path d="M3 4h2.1l2.2 10.2a1 1 0 0 0 1 .8h8.7a1 1 0 0 0 1-.8L20 8H7" />
        </svg>
      </span>
      {total > 0 && <span className="floating-cart__count">{total}</span>}
    </button>
  );
};

export default FloatingCart;
