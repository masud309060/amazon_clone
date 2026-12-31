import React from 'react';
import './Subtotal.css';
import { NumericFormat } from 'react-number-format';
import { useStateValue } from '../../State/StateProvider';
import { getBasketCount, getBasketTotal } from '../../State/reducer';
import { useNavigate } from 'react-router-dom';

const Subtotal = () => {
  const navigate = useNavigate();
  const [{ basket, user, isGift }, dispatch] = useStateValue();
  const itemCount = getBasketCount(basket);

  const handleProceed = () => {
    if (user) {
      navigate('/payment');
    } else {
      navigate('/login', { state: { from: '/payment' } });
    }
  };

  return (
    <div className="subtotal">
      <NumericFormat
        renderText={(value) => (
          <>
            <p className="subtotal__text">
              Subtotal ({itemCount} {itemCount === 1 ? 'item' : 'items'}): <strong>{value}</strong>
            </p>
            <label className="subtotal__gift">
              <input
                type="checkbox"
                checked={Boolean(isGift)}
                onChange={(e) =>
                  dispatch({ type: 'SET_GIFT', isGift: e.target.checked })
                }
              />{' '}
              This order contains a gift
            </label>
          </>
        )}
        decimalScale={2}
        fixedDecimalScale={true}
        value={getBasketTotal(basket)}
        displayType="text"
        thousandSeparator={true}
        prefix="$"
      />
      <button
        type="button"
        disabled={!basket?.length}
        onClick={handleProceed}
      >
        Proceed to Checkout
      </button>
    </div>
  );
};

export default Subtotal;
