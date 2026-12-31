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
  wishlist: loadFromStorage('amazon_clone_wishlist', []),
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

export const getBasketCount = (basket) =>
  basket?.reduce((count, item) => count + (item.quantity || 1), 0) || 0;

export const getBasketTotal = (basket) =>
  basket?.reduce(
    (amount, item) => Number(item.price) * (item.quantity || 1) + amount,
    0
  ) || 0;

const reducer = (state, action) => {
  switch (action.type) {
    case 'ADD_TO_BASKET': {
      const addedQty = action.item.quantity || 1;
      const existingIndex = state.basket.findIndex(
        (item) => item.id === action.item.id
      );

      let nextBasket;
      if (existingIndex >= 0) {
        nextBasket = state.basket.map((item, idx) =>
          idx === existingIndex
            ? { ...item, quantity: (item.quantity || 1) + addedQty }
            : item
        );
      } else {
        nextBasket = [...state.basket, { ...action.item, quantity: addedQty }];
      }

      saveToStorage('amazon_clone_basket', nextBasket);
      return {
        ...state,
        basket: nextBasket,
      };
    }

    case 'UPDATE_QUANTITY': {
      const nextBasket = state.basket
        .map((item) =>
          item.id === action.id ? { ...item, quantity: action.quantity } : item
        )
        .filter((item) => (item.quantity ?? 1) > 0);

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

    case 'TOGGLE_WISHLIST': {
      const exists = state.wishlist.includes(action.id);
      const nextWishlist = exists
        ? state.wishlist.filter((itemId) => itemId !== action.id)
        : [...state.wishlist, action.id];
      saveToStorage('amazon_clone_wishlist', nextWishlist);
      return {
        ...state,
        wishlist: nextWishlist,
      };
    }

    default:
      return state;
  }
};

export default reducer;
