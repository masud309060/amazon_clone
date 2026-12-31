import Rating from '@mui/material/Rating';
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useStateValue } from '../../State/StateProvider';
import './Product.css';

const Product = ({
  id,
  title,
  price,
  rating,
  image,
  category,
  description,
  onQuickView,
}) => {
  const [{ wishlist = [] }, dispatch] = useStateValue();
  const [added, setAdded] = useState(false);

  const isWishlisted = wishlist.includes(id);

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

  const toggleWishlist = () => {
    dispatch({
      type: 'TOGGLE_WISHLIST',
      id,
    });
  };

  return (
    <article className="product">
      <div className="product__topBar">
        {category ? (
          <span className="product__category">{category}</span>
        ) : (
          <span />
        )}
        <button
          type="button"
          className={`product__wishBtn ${isWishlisted ? 'product__wishBtn--active' : ''}`}
          onClick={toggleWishlist}
          aria-pressed={isWishlisted}
          aria-label={isWishlisted ? `Remove ${title} from saved` : `Save ${title}`}
          title={isWishlisted ? 'Saved' : 'Save for later'}
        >
          {isWishlisted ? '♥' : '♡'}
        </button>
      </div>

      <div className="product__info">
        <Link to={`/product/${id}`} className="product__titleLink">
          <p className="product__title">{title}</p>
        </Link>
        <p className="product__price">
          <small>$</small>
          <strong>{price}</strong>
        </p>
        <div className="product__rating">
          <Rating name={`rating-${id}`} value={+rating} readOnly size="small" />
        </div>
      </div>

      <Link to={`/product/${id}`} className="product__imageLink">
        <img className="product__image" src={image} alt={title} loading="lazy" />
      </Link>

      <div className="product__actions">
        <button
          type="button"
          onClick={addToBasket}
          className={`product__button ${added ? 'product__button--added' : ''}`}
        >
          {added ? '✓ Added' : 'Add to Basket'}
        </button>
        {onQuickView && (
          <button
            type="button"
            className="product__quickViewBtn"
            onClick={() =>
              onQuickView({ id, title, price, rating, image, category, description })
            }
          >
            Quick view
          </button>
        )}
      </div>
    </article>
  );
};

export default Product;
