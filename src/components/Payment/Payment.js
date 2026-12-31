import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useStateValue } from '../../State/StateProvider';
import CheckoutProduct from '../CheckoutProduct/CheckoutProduct';
import './Payment.css';
import { NumericFormat } from "react-number-format";
import { CardElement, useElements, useStripe } from '@stripe/react-stripe-js';
import { getBasketTotal } from '../../State/reducer';
import axios from '../../axios';

const Payment = () => {
  const navigate = useNavigate();
  const [{ basket, user, shippingAddress, isGift }, dispatch] = useStateValue();
  const stripe = useStripe();
  const elements = useElements();

  const [succeeded, setSucceeded] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState(null);
  const [disabled, setDisabled] = useState(true);
  const [clientSecret, setClientSecret] = useState('');
  const [editingAddress, setEditingAddress] = useState(!shippingAddress?.address);
  const [addressDraft, setAddressDraft] = useState(
    shippingAddress || {
      fullName: '',
      address: '',
      city: '',
      postalCode: '',
      country: '',
      phone: '',
    }
  );
  const [addressSavedMsg, setAddressSavedMsg] = useState('');

  useEffect(() => {
    const total = Math.round(getBasketTotal(basket) * 100);
    if (!basket.length || total <= 0) {
      setClientSecret('');
      return;
    }

    const getClientSecret = async () => {
      try {
        const response = await axios({
          method: 'POST',
          url: `/payments/create?total=${total}`,
        });
        setClientSecret(response.data.clientSecret);
      } catch (err) {
        setError(err.response?.data?.error || err.message);
      }
    };

    getClientSecret();
  }, [basket]);

  const handleAddressSave = (e) => {
    e.preventDefault();
    if (!addressDraft.address.trim() || !addressDraft.city.trim()) {
      setError('Please enter at least a street address and city.');
      return;
    }
    setError(null);
    dispatch({
      type: 'SET_SHIPPING_ADDRESS',
      address: {
        ...addressDraft,
        fullName: addressDraft.fullName.trim(),
        address: addressDraft.address.trim(),
        city: addressDraft.city.trim(),
        postalCode: addressDraft.postalCode.trim(),
        country: addressDraft.country.trim(),
        phone: addressDraft.phone.trim(),
      },
    });
    setEditingAddress(false);
    setAddressSavedMsg('Delivery address updated.');
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!user) {
      navigate('/login', { state: { from: '/payment' } });
      return;
    }
    if (!shippingAddress?.address || !shippingAddress?.city) {
      setEditingAddress(true);
      setError('Please save your delivery address before placing the order.');
      return;
    }
    if (!stripe || !elements || !clientSecret) {
      return;
    }
    setProcessing(true);
    setError(null);

    const { paymentIntent, error: stripeError } = await stripe.confirmCardPayment(clientSecret, {
      payment_method: {
        card: elements.getElement(CardElement),
        billing_details: {
          name: shippingAddress.fullName || user.email,
          email: user.email,
        },
      },
    });

    if (stripeError) {
      setError(stripeError.message);
      setProcessing(false);
      return;
    }

    const orderDetails = {
      email: user.email,
      uid: user.uid,
      paymentIntentId: paymentIntent.id,
      basket,
      amount: paymentIntent.amount,
      created: paymentIntent.created,
      isGift: Boolean(isGift),
      shippingAddress,
    };

    axios({
      url: "/order/details",
      method: 'post',
      data: orderDetails,
    })
      .then(() => {
        setSucceeded(true);
        setError(null);
        setProcessing(false);

        dispatch({
          type: 'EMPTY_BASKET',
        });

        navigate('/orders', {
          replace: true,
          state: {
            orderConfirmed: true,
            paymentIntentId: paymentIntent.id,
            amount: paymentIntent.amount,
            shippingAddress,
          },
        });
      })
      .catch((err) => {
        setError(err.response?.data?.error || err.message);
        setProcessing(false);
      });
  };

  const handleChange = (event) => {
    setDisabled(event.empty);
    setError(event.error ? event.error.message : "");
  };

  return (
    <div className="payment">
      <div className="payment__container">
        <h1>
          Checkout (<Link to="/checkout">{basket.length} items</Link>)
        </h1>

        {!user && (
          <div className="payment__authNotice" role="status">
            Please <Link to="/login" state={{ from: '/payment' }}>sign in</Link> to complete your order.
          </div>
        )}

        <section className="payment__section">
          <div className="payment__title">
            <h2>Delivery Address</h2>
          </div>
          <div className="payment__address">
            {editingAddress ? (
              <form className="payment__addressForm" onSubmit={handleAddressSave}>
                <div className="payment__field">
                  <label htmlFor="ship-name">Full name</label>
                  <input
                    id="ship-name"
                    type="text"
                    autoComplete="name"
                    placeholder="Recipient name"
                    value={addressDraft.fullName}
                    onChange={(e) =>
                      setAddressDraft({ ...addressDraft, fullName: e.target.value })
                    }
                  />
                </div>
                <div className="payment__field">
                  <label htmlFor="ship-address">Street address *</label>
                  <input
                    id="ship-address"
                    type="text"
                    autoComplete="street-address"
                    required
                    value={addressDraft.address}
                    onChange={(e) =>
                      setAddressDraft({ ...addressDraft, address: e.target.value })
                    }
                  />
                </div>
                <div className="payment__fieldRow">
                  <div className="payment__field">
                    <label htmlFor="ship-city">City *</label>
                    <input
                      id="ship-city"
                      type="text"
                      autoComplete="address-level2"
                      required
                      value={addressDraft.city}
                      onChange={(e) =>
                        setAddressDraft({ ...addressDraft, city: e.target.value })
                      }
                    />
                  </div>
                  <div className="payment__field">
                    <label htmlFor="ship-postal">Postal code</label>
                    <input
                      id="ship-postal"
                      type="text"
                      autoComplete="postal-code"
                      value={addressDraft.postalCode}
                      onChange={(e) =>
                        setAddressDraft({ ...addressDraft, postalCode: e.target.value })
                      }
                    />
                  </div>
                </div>
                <div className="payment__fieldRow">
                  <div className="payment__field">
                    <label htmlFor="ship-country">Country</label>
                    <input
                      id="ship-country"
                      type="text"
                      autoComplete="country-name"
                      value={addressDraft.country}
                      onChange={(e) =>
                        setAddressDraft({ ...addressDraft, country: e.target.value })
                      }
                    />
                  </div>
                  <div className="payment__field">
                    <label htmlFor="ship-phone">Phone</label>
                    <input
                      id="ship-phone"
                      type="tel"
                      autoComplete="tel"
                      value={addressDraft.phone}
                      onChange={(e) =>
                        setAddressDraft({ ...addressDraft, phone: e.target.value })
                      }
                    />
                  </div>
                </div>
                <div className="payment__addressActions">
                  <button type="submit" className="payment__saveAddressBtn">
                    Use this address
                  </button>
                  {shippingAddress?.address && (
                    <button
                      type="button"
                      className="payment__cancelAddressBtn"
                      onClick={() => {
                        setAddressDraft(shippingAddress);
                        setEditingAddress(false);
                      }}
                    >
                      Cancel
                    </button>
                  )}
                </div>
              </form>
            ) : (
              <div className="payment__addressSummary">
                <div>
                  {shippingAddress?.fullName && (
                    <p><strong>{shippingAddress.fullName}</strong></p>
                  )}
                  <p>{user?.email || 'Guest'}</p>
                  <p>{shippingAddress?.address}</p>
                  <p>
                    {[shippingAddress?.city, shippingAddress?.postalCode]
                      .filter(Boolean)
                      .join(' - ')}
                    {shippingAddress?.country ? `, ${shippingAddress.country}` : ''}
                  </p>
                  {shippingAddress?.phone && <p>Phone: {shippingAddress.phone}</p>}
                  {addressSavedMsg && (
                    <p className="payment__addressSaved" role="status">
                      {addressSavedMsg}
                    </p>
                  )}
                </div>
                <button
                  type="button"
                  className="payment__editAddressBtn"
                  onClick={() => {
                    setAddressSavedMsg('');
                    setAddressDraft(shippingAddress);
                    setEditingAddress(true);
                  }}
                >
                  Change address
                </button>
              </div>
            )}
          </div>
        </section>

        <section className="payment__section">
          <div className="payment__title">
            <h2>Review items and delivery</h2>
          </div>
          <div className="payment__items">
            {basket.length === 0 ? (
              <p>
                Your basket is empty. <Link to="/">Go back to shopping</Link>.
              </p>
            ) : (
              basket.map((item, i) => (
                <CheckoutProduct
                  id={item.id}
                  title={item.title}
                  price={item.price}
                  rating={item.rating}
                  image={item.image}
                  key={`${item.id}-${i}`}
                />
              ))
            )}
          </div>
        </section>

        <section className="payment__section">
          <div className="payment__title">
            <h2>Payment Method</h2>
          </div>
          <div className="payment__details">
            <form onSubmit={handleSubmit}>
              <div className="payment__cardBox">
                <CardElement onChange={handleChange} />
              </div>

              <div className="payment__currencyContainer">
                <NumericFormat
                  renderText={(value) => (
                    <h3>
                      Order Total: <strong>{value}</strong>
                    </h3>
                  )}
                  decimalScale={2}
                  fixedDecimalScale={true}
                  value={getBasketTotal(basket)}
                  displayType="text"
                  thousandSeparator={true}
                  prefix="$"
                />
                <button
                  type="submit"
                  className="payment__buyButton"
                  disabled={
                    processing ||
                    disabled ||
                    succeeded ||
                    !clientSecret ||
                    !user ||
                    !shippingAddress?.address ||
                    !shippingAddress?.city
                  }
                >
                  {processing ? "Processing..." : "Buy Now"}
                </button>
                {(!shippingAddress?.address || !shippingAddress?.city) && (
                  <p className="payment__addressHint">
                    Save your delivery address above to enable payment.
                  </p>
                )}
              </div>

              {error && (
                <div className="payment__error" role="alert">
                  {error}
                </div>
              )}
            </form>
          </div>
        </section>
      </div>
    </div>
  );
};

export default Payment;
