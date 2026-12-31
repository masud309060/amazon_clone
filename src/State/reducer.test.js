import { describe, expect, it, beforeEach } from 'vitest';
import reducer, {
  getBasketCount,
  getBasketTotal,
  initialState,
} from './reducer';

describe('basket reducer', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('adds new items with quantity 1 and groups duplicate items', () => {
    const item = { id: '1', title: 'Book', price: '10.50', rating: '4', image: 'a.png' };
    let state = reducer(initialState, { type: 'ADD_TO_BASKET', item });
    expect(state.basket).toHaveLength(1);
    expect(state.basket[0].quantity).toBe(1);

    state = reducer(state, { type: 'ADD_TO_BASKET', item });
    expect(state.basket).toHaveLength(1);
    expect(state.basket[0].quantity).toBe(2);
    expect(getBasketCount(state.basket)).toBe(2);
    expect(getBasketTotal(state.basket)).toBeCloseTo(21.0);
  });

  it('updates item quantity and removes item when quantity reaches 0', () => {
    const item = { id: '1', title: 'Book', price: '15.00', quantity: 2 };
    let state = { ...initialState, basket: [item] };

    state = reducer(state, { type: 'UPDATE_QUANTITY', id: '1', quantity: 3 });
    expect(state.basket[0].quantity).toBe(3);

    state = reducer(state, { type: 'UPDATE_QUANTITY', id: '1', quantity: 0 });
    expect(state.basket).toHaveLength(0);
  });

  it('removes item and empties basket', () => {
    const stateWithItems = {
      ...initialState,
      isGift: true,
      basket: [
        { id: '1', price: '10', quantity: 1 },
        { id: '2', price: '20', quantity: 2 },
      ],
    };

    const afterRemove = reducer(stateWithItems, { type: 'REMOVE_FROM_BASKET', id: '1' });
    expect(afterRemove.basket).toHaveLength(1);
    expect(afterRemove.basket[0].id).toBe('2');

    const afterEmpty = reducer(afterRemove, { type: 'EMPTY_BASKET' });
    expect(afterEmpty.basket).toHaveLength(0);
    expect(afterEmpty.isGift).toBe(false);
  });

  it('saves shipping address', () => {
    const address = {
      fullName: 'Test User',
      address: '123 Main St',
      city: 'Dhaka',
      postalCode: '1212',
      country: 'Bangladesh',
      phone: '01700000000',
    };
    const next = reducer(initialState, { type: 'SET_SHIPPING_ADDRESS', address });
    expect(next.shippingAddress).toEqual(address);
  });
});

