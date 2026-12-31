import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import Rating from '@mui/material/Rating';
import { PRODUCTS } from '../../data/products';
import { useStateValue } from '../../State/StateProvider';
import axios from '../../axios';
import './ProductDetail.css';

const ProductDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [, dispatch] = useStateValue();

  const [product, setProduct] = useState(() =>
    PRODUCTS.find((item) => item.id === id) || null
  );
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);

  useEffect(() => {
    setQuantity(1);
    setAdded(false);
    const localMatch = PRODUCTS.find((item) => item.id === id) || null;
    setProduct(localMatch);

    let active = true;
    axios
      .get(`/products/${encodeURIComponent(id)}`)
      .then((res) => {
        if (active && res.data?.id) {
          setProduct(res.data);
        }
      })
      .catch(() => {
        // Keep local match
      });

    return () => {
      active = false;
    };
  }, [id]);

  if (!product) {
    return (
      <div className="productDetail productDetail--notFound">
        <h1>Product not found</h1>
        <p>The product you requested does not exist.</p>
        <Link to="/" className="productDetail__backLink">
          Back to home
        </Link>
      </div>
    );
  }

  const handleAddToBasket = () => {
    dispatch({
      type: 'ADD_TO_BASKET',
      item: {
        id: product.id,
        title: product.title,
        price: product.price,
        rating: product.rating,
        image: product.image,
        quantity,
      },
    });
    setAdded(true);
    setTimeout(() => setAdded(false), 1200);
  };

  const handleBuyNow = () => {
    dispatch({
      type: 'ADD_TO_BASKET',
      item: {
        id: product.id,
        title: product.title,
        price: product.price,
        rating: product.rating,
        image: product.image,
        quantity,
      },
    });
    navigate('/checkout');
  };

  return (
    <div className="productDetail">
      <nav className="productDetail__breadcrumb" aria-label="Breadcrumb">
        <Link to="/">Home</Link>
        <span aria-hidden="true">/</span>
        <span>{product.category}</span>
      </nav>

      <div className="productDetail__card">
        <div className="productDetail__imageWrap">
          <img
            src={product.image}
            alt={product.title}
            className="productDetail__image"
          />
        </div>

        <div className="productDetail__info">
          <span className="productDetail__category">{product.category}</span>
          <h1 className="productDetail__title">{product.title}</h1>

          <div className="productDetail__ratingRow">
            <Rating value={+product.rating} readOnly size="small" />
            <span>{product.rating} out of 5</span>
          </div>

          <p className="productDetail__price">
            <small>$</small>
            <strong>{product.price}</strong>
          </p>

          <p className="productDetail__description">{product.description}</p>

          <div className="productDetail__controls">
            <label htmlFor="detail-qty">Quantity:</label>
            <select
              id="detail-qty"
              value={quantity}
              onChange={(e) => setQuantity(Number(e.target.value))}
            >
              {[1, 2, 3, 4, 5, 10].map((qty) => (
                <option key={qty} value={qty}>
                  {qty}
                </option>
              ))}
            </select>
          </div>

          <div className="productDetail__actions">
            <button
              type="button"
              className="productDetail__addBtn"
              onClick={handleAddToBasket}
            >
              {added ? '✓ Added to Basket' : 'Add to Basket'}
            </button>
            <button
              type="button"
              className="productDetail__buyBtn"
              onClick={handleBuyNow}
            >
              Buy Now
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductDetail;

