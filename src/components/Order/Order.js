import React from 'react';
import './Order.css';
import CheckoutProduct from "../CheckoutProduct/CheckoutProduct";
import { NumericFormat } from "react-number-format";
import { getBasketTotal } from "../../State/reducer";

const Order = ({ order }) => {
  const createdMs = order?.created
    ? order.created < 1e12
      ? order.created * 1000
      : order.created
    : null;

  return (
    <article className="order">
      <div className="order__userInfo">
        <div className="order__time">
          <h2>Order</h2>
          <p>{createdMs ? new Date(createdMs).toLocaleString() : 'N/A'}</p>
        </div>
        <div className="order__id">
          <h2>Payment ID</h2>
          <p>{order.paymentIntentId}</p>
        </div>
      </div>

      <div className="order__product">
        {order?.basket?.map((item, i) => (
          <CheckoutProduct
            id={item.id}
            title={item.title}
            image={item.image}
            price={item.price}
            rating={item.rating}
            hideButton
            key={`${item.id}-${i}`}
          />
        ))}
      </div>

      <div className="order__total">
        <NumericFormat
          renderText={(value) => (
            <h3>
              Order Total: <strong>{value}</strong>
            </h3>
          )}
          decimalScale={2}
          fixedDecimalScale={true}
          value={getBasketTotal(order?.basket)}
          displayType="text"
          thousandSeparator={true}
          prefix="$"
        />
      </div>
    </article>
  );
};

export default Order;
