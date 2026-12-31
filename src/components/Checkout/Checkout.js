import React from 'react';
import { Link } from 'react-router-dom';
import { useStateValue } from '../../State/StateProvider';
import CheckoutProduct from '../CheckoutProduct/CheckoutProduct';
import Subtotal from '../Subtotal/Subtotal';
import './Checkout.css';

const Checkout = () => {
  const [{ basket, user }, dispatch] = useStateValue();

  return (
    <div className="checkout">
      <div className="checkout__left">
        <img
          className="checkout__ad"
          src="https://images-eu.ssl-images-amazon.com/images/G/31/img17/Home/HF/minions/Web-banner1.gif"
          alt="Promotional banner"
        />
        <div className="checkout__header">
          <p className="checkout__user">Hello, {user ? user.email : 'Guest'}</p>
          <div className="checkout__titleRow">
            <h1 className="checkout__title">Your Shopping Basket</h1>
            {basket.length > 0 && (
              <button
                type="button"
                className="checkout__clearBtn"
                onClick={() => dispatch({ type: 'EMPTY_BASKET' })}
              >
                Clear basket
              </button>
            )}
          </div>
        </div>

        <div className="checkout__product">
          {basket.length === 0 ? (
            <div className="checkout__empty">
              <p>Your shopping basket is currently empty.</p>
              <Link to="/" className="checkout__shopLink">
                Continue shopping
              </Link>
            </div>
          ) : (
            basket.map((item, index) => (
              <CheckoutProduct
                id={item.id}
                title={item.title}
                image={item.image}
                price={item.price}
                rating={item.rating}
                quantity={item.quantity || 1}
                key={`${item.id}-${index}`}
              />
            ))
          )}
        </div>
      </div>

      <div className="checkout__right">
        <Subtotal />
      </div>
    </div>
  );
};

export default Checkout;
