import React from "react";
import "./Subtotal.css";
import { NumericFormat } from "react-number-format";
import { useStateValue } from "../../State/StateProvider";
import { getBasketTotal } from "../../State/reducer";
import { useNavigate } from "react-router-dom";

const Subtotal = () => {
  const navigate = useNavigate()
  const [{basket, user}] = useStateValue();

  return (
    <div className="subtotal">
      <NumericFormat 
        renderText={(value) => (
          <>
            <p>
              Subtotal ({basket?.length} items): <strong>{value}</strong>
            </p>
            <small className="subtotal__gift">
              <input type="checkbox" /> This order contains a gift
            </small>
          </>
        )}
        decimalScale={2}
        fixedDecimalScale={true}
        value={getBasketTotal(basket)} //part of the homework 
        displayType={"text"}
        thousandSeparator={true}
        prefix={"$"}
      />
      {
        user ? 
        <button onClick={() => navigate('/payment')}>Proceed to Checkout</button> :
        <button onClick={() => navigate('/login')}>Proceed to Checkout</button> 
      }
    </div>
  );
};

export default Subtotal;
