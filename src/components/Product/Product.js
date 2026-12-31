import Rating from '@mui/material/Rating';
import React from 'react';
import { useStateValue } from '../../State/StateProvider';
import './Product.css';

const Product = ({ id, title, price, rating, image }) => {
  const [, dispatch] = useStateValue();

  const addToBasket = () => {
    dispatch({
      type: 'ADD_TO_BASKET',
      item: {
        id,
        title,
        price,
        rating,
        image,
      },
    });
  };

  return (
    <article className="product">
      <div className="product__info">
        <p className="product__title">{title}</p>
        <p className="product__price">
          <small>$</small>
          <strong>{price}</strong>
        </p>
        <div className="product__rating">
          <Rating
            name={`rating-${id}`}
            value={+rating}
            readOnly
            size="small"
          />
        </div>
      </div>

      <img className="product__image" src={image} alt={title} loading="lazy" />

      <button type="button" onClick={addToBasket} className="product__button">
        Add to Basket
      </button>
    </article>
  );
};

export default Product;
