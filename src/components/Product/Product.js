import Rating from '@mui/material/Rating';
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useStateValue } from '../../State/StateProvider';
import './Product.css';

const Product = ({ id, title, price, rating, image, category }) => {
  const [, dispatch] = useStateValue();
  const [added, setAdded] = useState(false);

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
    setAdded(true);
    setTimeout(() => setAdded(false), 1200);
  };

  return (
    <article className="product">
      <div className="product__info">
        {category && <span className="product__category">{category}</span>}
        <Link to={`/product/${id}`} className="product__titleLink">
          <p className="product__title">{title}</p>
        </Link>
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

      <Link to={`/product/${id}`} className="product__imageLink">
        <img className="product__image" src={image} alt={title} loading="lazy" />
      </Link>

      <button
        type="button"
        onClick={addToBasket}
        className={`product__button ${added ? 'product__button--added' : ''}`}
      >
        {added ? '✓ Added' : 'Add to Basket'}
      </button>
    </article>
  );
};

export default Product;
