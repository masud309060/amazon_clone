import React, { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import './Orders.css';
import axios from '../../axios';
import Order from "../Order/Order";
import { useStateValue } from "../../State/StateProvider";

const Orders = () => {
  const [{ user }] = useStateValue();
  const location = useLocation();
  const [orderData, setOrderData] = useState([]);
  const [showConfirmation, setShowConfirmation] = useState(
    Boolean(location.state?.orderConfirmed)
  );

  useEffect(() => {
    if (user?.email) {
      axios
        .get(`/order/details?email=${encodeURIComponent(user.email)}`)
        .then((res) => setOrderData(res.data || []))
        .catch((err) => console.error(err));
    }
  }, [user]);

  return (
    <div className="orders">
      <div className="orders__container">
        {showConfirmation && (
          <div className="orders__confirmation" role="status">
            <div>
              <h2>Order placed, thank you!</h2>
              <p>
                Payment ID: <strong>{location.state?.paymentIntentId}</strong>
              </p>
              {location.state?.shippingAddress?.address && (
                <p>
                  Delivering to: {location.state.shippingAddress.address},{' '}
                  {location.state.shippingAddress.city}
                </p>
              )}
            </div>
            <button
              type="button"
              className="orders__dismissBtn"
              onClick={() => setShowConfirmation(false)}
              aria-label="Dismiss order confirmation"
            >
              Dismiss
            </button>
          </div>
        )}

        <h1>Your {orderData.length > 1 ? "Orders" : "Order"}</h1>

        {!user ? (
          <div className="orders__empty">
            <p>Please sign in to view your order history.</p>
            <Link to="/login" className="orders__link">
              Sign in
            </Link>
          </div>
        ) : orderData.length === 0 ? (
          <div className="orders__empty">
            <p>You have not placed any orders yet.</p>
            <Link to="/" className="orders__link">
              Start shopping
            </Link>
          </div>
        ) : (
          orderData.map((order, i) => <Order order={order} key={order._id || i} />)
        )}
      </div>
    </div>
  );
};

export default Orders;
