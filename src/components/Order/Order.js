import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import './Order.css';
import { NumericFormat } from 'react-number-format';
import { getBasketTotal } from '../../State/reducer';
import { useStateValue } from '../../State/StateProvider';

const cleanPart = (val) => {
  if (!val) return '';
  const trimmed = String(val).trim();
  if (!trimmed || trimmed.toLowerCase() === 'null' || trimmed.toLowerCase() === 'undefined') {
    return '';
  }
  return trimmed;
};

const Order = ({ order }) => {
  const [, dispatch] = useStateValue();
  const [boughtId, setBoughtId] = useState(null);

  const createdMs = order?.created
    ? order.created < 1e12
      ? order.created * 1000
      : order.created
    : null;

  const formattedDate = createdMs
    ? new Date(createdMs).toLocaleDateString(undefined, {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      })
    : 'N/A';

  const shipping = order?.shippingAddress;
  const formattedShipping = shipping
    ? [shipping.fullName, shipping.address, shipping.city, shipping.postalCode]
        .map(cleanPart)
        .filter(Boolean)
        .join(', ')
    : '';

  const orderTotal =
    typeof order?.amount === 'number' && order.amount > 0
      ? order.amount / 100
      : getBasketTotal(order?.basket);

  const handleBuyAgain = (item) => {
    dispatch({
      type: 'ADD_TO_BASKET',
      item: {
        id: item.id,
        title: item.title,
        price: item.price,
        rating: item.rating,
        image: item.image,
        quantity: 1,
      },
    });
    setBoughtId(item.id);
    setTimeout(() => setBoughtId(null), 1200);
  };

  return (
    <article className="order">
      <header className="order__header">
        <div className="order__metaGroup">
          <div className="order__metaItem">
            <span className="order__metaLabel">Order Placed</span>
            <span className="order__metaValue">{formattedDate}</span>
          </div>

          <div className="order__metaItem">
            <span className="order__metaLabel">Total</span>
            <NumericFormat
              value={orderTotal}
              displayType="text"
              thousandSeparator={true}
              decimalScale={2}
              fixedDecimalScale={true}
              prefix="$"
              renderText={(value) => (
                <span className="order__metaValue order__metaTotal">{value}</span>
              )}
            />
          </div>

          {formattedShipping && (
            <div className="order__metaItem order__metaShip">
              <span className="order__metaLabel">Ship To</span>
              <span className="order__metaValue" title={formattedShipping}>
                {formattedShipping}
              </span>
            </div>
          )}
        </div>

        <div className="order__metaId">
          <span className="order__metaLabel">Payment ID</span>
          <span className="order__metaValue order__paymentCode">
            {order.paymentIntentId}
          </span>
        </div>
      </header>

      <div className="order__body">
        <div className="order__statusBar">
          <span className="order__statusBadge">✓ Payment Confirmed</span>
          {order?.isGift && <span className="order__giftBadge">Gift Order</span>}
        </div>

        <div className="order__items">
          {order?.basket?.map((item, i) => (
            <div className="order__item" key={`${item.id}-${i}`}>
              <Link to={`/product/${item.id}`} className="order__itemImageLink">
                <img
                  src={item.image}
                  alt={item.title}
                  className="order__itemImage"
                />
              </Link>

              <div className="order__itemInfo">
                <Link to={`/product/${item.id}`} className="order__itemTitle">
                  {item.title}
                </Link>
                <div className="order__itemMeta">
                  <span>
                    ${Number(item.price).toFixed(2)} &times; {item.quantity || 1}
                  </span>
                </div>
                <div className="order__itemActions">
                  <button
                    type="button"
                    className={`order__buyAgainBtn ${
                      boughtId === item.id ? 'order__buyAgainBtn--added' : ''
                    }`}
                    onClick={() => handleBuyAgain(item)}
                  >
                    {boughtId === item.id ? '✓ Added to Basket' : 'Buy it again'}
                  </button>
                  <Link to={`/product/${item.id}`} className="order__viewLink">
                    View item
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </article>
  );
};

export default Order;
