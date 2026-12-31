export const initialState = {
  basket: [],
  user: null,
  searchQuery: '',
};

export const getBasketTotal = (basket) =>
  basket?.reduce((amount, item) => +item.price + amount, 0) || 0;

const reducer = (state, action) => {
  switch (action.type) {
    case 'ADD_TO_BASKET':
      return {
        ...state,
        basket: [...state.basket, action.item],
      };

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

      return {
        ...state,
        basket: newBasket,
      };
    }

    case 'EMPTY_BASKET':
      return {
        ...state,
        basket: [],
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

    default:
      return state;
  }
};

export default reducer;
