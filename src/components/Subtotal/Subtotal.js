import React from 'react';
import './Subtotal.css';
import { NumericFormat } from 'react-number-format';
import { useStateValue } from '../../State/StateProvider';
import { getBasketTotal } from '../../State/reducer';
import { useNavigate } from 'react-router-dom';

const Subtotal = () => {
  const navigate = useNavigate();
  const [{ basket, user }] = useStateValue();

  return (
    <div className="subtotal">
      <NumericFormat
        renderText={(value) => (
          <>
            <p className="subtotal__text">
              Subtotal ({basket?.length || 0} items): <strong>{value}</strong>
            </p>
            <label className="subtotal__gift">
              <input type="checkbox" /> This order contains a gift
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
        onClick={() => navigate(user ? '/payment' : '/login')}
      >
        Proceed to Checkout
      </button>
    </div>
  );
};

export default Subtotal;
