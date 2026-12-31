const loadFromStorage = (key, fallback) => {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
};

const saveToStorage = (key, value) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore storage quota errors
  }
};

export const initialState = {
  basket: loadFromStorage('amazon_clone_basket', []),
  user: null,
  searchQuery: '',
  isGift: false,
  shippingAddress: loadFromStorage('amazon_clone_shipping', {
    fullName: '',
    address: '',
    city: '',
    postalCode: '',
    country: '',
    phone: '',
  }),
};

export const getBasketTotal = (basket) =>
  basket?.reduce((amount, item) => +item.price + amount, 0) || 0;

const reducer = (state, action) => {
  switch (action.type) {
    case 'ADD_TO_BASKET': {
      const nextBasket = [...state.basket, action.item];
      saveToStorage('amazon_clone_basket', nextBasket);
      return {
        ...state,
        basket: nextBasket,
      };
    }

    case 'REMOVE_FROM_BASKET': {
      const index = state.basket.findIndex(
        (basketItem) => basketItem.id === action.id
      );
      const newBasket = [...state.basket];

      if (index >= 0) {
        newBasket.splice(index, 1);
      } else {
        console.warn(`Can't remove product (id: ${action.id}) as it is not in basket!`);
      }

      saveToStorage('amazon_clone_basket', newBasket);
      return {
        ...state,
        basket: newBasket,
      };
    }

    case 'EMPTY_BASKET':
      saveToStorage('amazon_clone_basket', []);
      return {
        ...state,
        basket: [],
        isGift: false,
      };

    case 'SET_USER':
      return {
        ...state,
        user: action.user,
      };

    case 'SET_SEARCH_QUERY':
      return {
        ...state,
        searchQuery: action.query,
      };

    case 'SET_GIFT':
      return {
        ...state,
        isGift: Boolean(action.isGift),
      };

    case 'SET_SHIPPING_ADDRESS':
      saveToStorage('amazon_clone_shipping', action.address);
      return {
        ...state,
        shippingAddress: action.address,
      };

    default:
      return state;
  }
};

export default reducer;
