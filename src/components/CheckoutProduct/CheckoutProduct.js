import React from 'react';
import { useStateValue } from '../../State/StateProvider';
import './CheckoutProduct.css';

function CheckoutProduct({ id, image, title, price, rating, hideButton }) {
  const [, dispatch] = useStateValue();

  const removeFromBasket = () => {
    dispatch({
      type: 'REMOVE_FROM_BASKET',
      id,
    });
  };

  return (
    <div className="checkoutProduct">
      <img className="checkoutProduct__image" src={image} alt={title} />

      <div className="checkoutProduct__info">
        <p className="checkoutProduct__title">{title}</p>
        <p className="checkoutProduct__price">
          <small>$</small>
          <strong>{price}</strong>
        </p>
        <div className="checkoutProduct__rating" aria-label={`Rated ${rating} out of 5`}>
          {Array(+rating)
            .fill()
            .map((_, i) => (
              <span key={i} aria-hidden="true">
                &#11088;
              </span>
            ))}
        </div>
        {!hideButton && (
          <button
            type="button"
            className="checkoutProduct__removeBtn"
            onClick={removeFromBasket}
          >
            Remove from Basket
          </button>
        )}
      </div>
    </div>
  );
}

export default CheckoutProduct;
