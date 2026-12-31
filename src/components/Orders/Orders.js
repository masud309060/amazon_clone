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
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [showConfirmation, setShowConfirmation] = useState(
    Boolean(location.state?.orderConfirmed)
  );

  useEffect(() => {
    if (!user?.email) {
      setOrderData([]);
      return;
    }

    let active = true;
    setLoading(true);
    setError("");

    axios
      .get(`/order/details?email=${encodeURIComponent(user.email)}`)
      .then((res) => {
        if (active) {
          setOrderData(Array.isArray(res.data) ? res.data : []);
        }
      })
      .catch((err) => {
        if (active) {
          setError(err.response?.data?.error || "Unable to load your orders right now.");
        }
      })
      .finally(() => {
        if (active) {
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [user]);

  return (
    <div className="orders">
      <div className="orders__container">
        <nav className="orders__breadcrumb" aria-label="Breadcrumb">
          <Link to="/">Home</Link>
          <span aria-hidden="true">/</span>
          <span>Your Orders</span>
        </nav>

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

        <div className="orders__headerRow">
          <h1>Your Orders</h1>
          {user && !loading && (
            <span className="orders__countBadge">
              {orderData.length} {orderData.length === 1 ? "order" : "orders"} placed
            </span>
          )}
        </div>

        {!user ? (
          <div className="orders__empty">
            <p>Please sign in to view your order history.</p>
            <Link to="/login" className="orders__ctaBtn">
              Sign in
            </Link>
          </div>
        ) : loading ? (
          <div className="orders__empty" role="status">
            <p>Loading your orders...</p>
          </div>
        ) : error ? (
          <div className="orders__error" role="alert">
            <p>{error}</p>
          </div>
        ) : orderData.length === 0 ? (
          <div className="orders__empty">
            <p>You have not placed any orders yet.</p>
            <Link to="/" className="orders__ctaBtn">
              Start shopping
            </Link>
          </div>
        ) : (
          <div className="orders__list">
            {orderData.map((order, i) => (
              <Order order={order} key={order._id || order.paymentIntentId || i} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Orders;
