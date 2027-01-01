import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import LocalShippingOutlinedIcon from '@mui/icons-material/LocalShippingOutlined';
import CreditCardOutlinedIcon from '@mui/icons-material/CreditCardOutlined';
import { useStateValue } from '../../State/StateProvider';
import CheckoutProduct from '../CheckoutProduct/CheckoutProduct';
import './Payment.css';
import { NumericFormat } from 'react-number-format';
import { CardElement, useElements, useStripe } from '@stripe/react-stripe-js';
import { getBasketCount, getBasketTotal } from '../../State/reducer';
import axios from '../../axios';

const CARD_ELEMENT_OPTIONS = {
  style: {
    base: {
      fontSize: '16px',
      color: '#0f1111',
      fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
      '::placeholder': {
        color: '#6b7280',
      },
    },
    invalid: {
      color: '#b3261e',
      iconColor: '#b3261e',
    },
  },
};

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

  const hasSavedAddress = Boolean(shippingAddress?.address && shippingAddress?.city);
  const basketTotal = getBasketTotal(basket);
  const basketCount = getBasketCount(basket);

  useEffect(() => {
    const total = Math.round(basketTotal * 100);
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
  }, [basket, basketTotal]);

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
    setAddressSavedMsg('Delivery address saved.');
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!user) {
      navigate('/login', { state: { from: '/payment' } });
      return;
    }
    if (!hasSavedAddress) {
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
      url: '/order/details',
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
    setError(event.error ? event.error.message : '');
  };

  const isBuyDisabled =
    processing ||
    disabled ||
    succeeded ||
    !clientSecret ||
    !user ||
    !hasSavedAddress ||
    basket.length === 0;

  return (
    <div className="payment">
      <div className="payment__topBar">
        <div className="payment__topBarInner">
          <h1>
            Checkout (<Link to="/checkout">{basketCount} {basketCount === 1 ? 'item' : 'items'}</Link>)
          </h1>
          <span className="payment__secureBadge">
            <LockOutlinedIcon fontSize="small" /> Secure checkout
          </span>
        </div>
      </div>

      <div className="payment__container">
        {!user && (
          <div className="payment__authNotice" role="status">
            Please <Link to="/login" state={{ from: '/payment' }}>sign in</Link> to complete your order.
          </div>
        )}

        <div className="payment__layout">
          <div className="payment__steps">
            {/* Step 1: Delivery Address */}
            <section className="payment__card">
              <div className="payment__cardHeader">
                <div className="payment__stepTitle">
                  <span className="payment__stepBadge">1</span>
                  <h2>Delivery Address</h2>
                </div>
                <span
                  className={`payment__statusPill ${
                    hasSavedAddress ? 'payment__statusPill--ok' : 'payment__statusPill--warn'
                  }`}
                >
                  {hasSavedAddress ? '✓ Saved' : 'Required'}
                </span>
              </div>

              <div className="payment__cardBody">
                {editingAddress ? (
                  <form className="payment__addressForm" onSubmit={handleAddressSave}>
                    <div className="payment__field">
                      <label htmlFor="ship-name">Full name</label>
                      <input
                        id="ship-name"
                        type="text"
                        autoComplete="name"
                        placeholder="Recipient full name"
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
                        placeholder="House no, road, apartment, etc."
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
                          placeholder="City"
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
                          placeholder="ZIP / Postal code"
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
                          placeholder="Country"
                          value={addressDraft.country}
                          onChange={(e) =>
                            setAddressDraft({ ...addressDraft, country: e.target.value })
                          }
                        />
                      </div>
                      <div className="payment__field">
                        <label htmlFor="ship-phone">Phone number</label>
                        <input
                          id="ship-phone"
                          type="tel"
                          autoComplete="tel"
                          placeholder="Contact number"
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
                      {hasSavedAddress && (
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
                    <div className="payment__addressDetails">
                      {shippingAddress?.fullName && (
                        <p className="payment__addressName">{shippingAddress.fullName}</p>
                      )}
                      <p>{shippingAddress?.address}</p>
                      <p>
                        {[shippingAddress?.city, shippingAddress?.postalCode]
                          .filter(Boolean)
                          .join(' - ')}
                        {shippingAddress?.country ? `, ${shippingAddress.country}` : ''}
                      </p>
                      {shippingAddress?.phone && <p>Phone: {shippingAddress.phone}</p>}
                      <p className="payment__addressEmail">{user?.email || 'Guest'}</p>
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
                      Change
                    </button>
                  </div>
                )}
              </div>
            </section>

            {/* Step 2: Review Items */}
            <section className="payment__card">
              <div className="payment__cardHeader">
                <div className="payment__stepTitle">
                  <span className="payment__stepBadge">2</span>
                  <h2>Review items and delivery</h2>
                </div>
                <span className="payment__shippingTag">
                  <LocalShippingOutlinedIcon fontSize="small" /> Free delivery
                </span>
              </div>

              <div className="payment__cardBody">
                {basket.length === 0 ? (
                  <p className="payment__emptyText">
                    Your basket is empty. <Link to="/">Go back to shopping</Link>.
                  </p>
                ) : (
                  <div className="payment__items">
                    {basket.map((item, i) => (
                      <CheckoutProduct
                        id={item.id}
                        title={item.title}
                        price={item.price}
                        rating={item.rating}
                        image={item.image}
                        quantity={item.quantity || 1}
                        key={`${item.id}-${i}`}
                      />
                    ))}
                  </div>
                )}
              </div>
            </section>

            {/* Step 3: Payment Method */}
            <section className="payment__card">
              <div className="payment__cardHeader">
                <div className="payment__stepTitle">
                  <span className="payment__stepBadge">3</span>
                  <h2>Payment Method</h2>
                </div>
                <span className="payment__cardBrandTag">
                  <CreditCardOutlinedIcon fontSize="small" /> Card (Stripe)
                </span>
              </div>

              <div className="payment__cardBody">
                <form id="payment-form" onSubmit={handleSubmit}>
                  <label className="payment__cardLabel">Card details</label>
                  <div className="payment__cardBox">
                    <CardElement options={CARD_ELEMENT_OPTIONS} onChange={handleChange} />
                  </div>
                  <p className="payment__cardHint">
                    Encrypted &amp; processed securely by Stripe.
                  </p>

                  {error && (
                    <div className="payment__error" role="alert">
                      {error}
                    </div>
                  )}
                </form>
              </div>
            </section>
          </div>

          {/* Right Sidebar: Order Summary */}
          <aside className="payment__summary" aria-label="Order summary">
            <div className="payment__summaryCard">
              <h2>Order Summary</h2>

              <div className="payment__summaryRows">
                <div className="payment__summaryRow">
                  <span>Items ({basketCount}):</span>
                  <NumericFormat
                    value={basketTotal}
                    displayType="text"
                    thousandSeparator={true}
                    decimalScale={2}
                    fixedDecimalScale={true}
                    prefix="$"
                  />
                </div>
                <div className="payment__summaryRow">
                  <span>Shipping &amp; handling:</span>
                  <span className="payment__freeText">$0.00</span>
                </div>
                {isGift && (
                  <div className="payment__summaryRow">
                    <span>Gift option:</span>
                    <span>Included</span>
                  </div>
                )}
              </div>

              <div className="payment__summaryTotal">
                <span>Order total:</span>
                <NumericFormat
                  value={basketTotal}
                  displayType="text"
                  thousandSeparator={true}
                  decimalScale={2}
                  fixedDecimalScale={true}
                  prefix="$"
                />
              </div>

              <button
                type="submit"
                form="payment-form"
                className="payment__buyButton"
                disabled={isBuyDisabled}
              >
                <LockOutlinedIcon fontSize="small" />
                <span>{processing ? 'Processing...' : 'Place your order'}</span>
              </button>

              {!hasSavedAddress && (
                <p className="payment__addressHint">
                  Save your delivery address in Step 1 to continue.
                </p>
              )}

              <p className="payment__terms">
                By placing your order, you agree to Ama Shop Online&apos;s privacy notice and conditions of use.
              </p>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
};

export default Payment;
