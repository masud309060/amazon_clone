import React from 'react';
import './Header.css';
import SearchIcon from '@mui/icons-material/Search';
import ShoppingBasketIcon from '@mui/icons-material/ShoppingBasket';
import { Link, useNavigate } from 'react-router-dom';
import { useStateValue } from '../../State/StateProvider';
import { getBasketCount } from '../../State/reducer';
import { signOut } from 'firebase/auth';
import { auth } from '../../firebase';

const Header = () => {
  const [{ basket, user, searchQuery }, dispatch] = useStateValue();
  const navigate = useNavigate();
  const basketCount = getBasketCount(basket);

  const handleAuthentication = () => {
    if (user) {
      signOut(auth);
    }
  };

  const handleSearchChange = (e) => {
    dispatch({
      type: 'SET_SEARCH_QUERY',
      query: e.target.value,
    });
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    navigate('/');
  };

  return (
    <header className="header">
      <a href="#main-content" className="skip-link visually-hidden">
        Skip to main content
      </a>

      <Link to="/" className="header__logoLink" aria-label="Amazon Clone Home">
        <svg
          className="header__logo"
          viewBox="0 0 120 38"
          width="100"
          height="32"
          role="img"
          aria-label="Amazon"
        >
          <text
            x="6"
            y="24"
            fill="#ffffff"
            fontFamily="Arial, Helvetica, sans-serif"
            fontSize="24"
            fontWeight="700"
            letterSpacing="-0.5"
          >
            amazon
          </text>
          <path
            d="M16 29 C38 37, 72 37, 94 28"
            fill="none"
            stroke="#ff9900"
            strokeWidth="2.8"
            strokeLinecap="round"
          />
          <path
            d="M89 25 L96 28 L91 34"
            fill="none"
            stroke="#ff9900"
            strokeWidth="2.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </Link>

      <search className="header__searchWrapper">
        <form className="header__search" onSubmit={handleSearchSubmit}>
          <label htmlFor="header-search-input" className="visually-hidden">
            Search products
          </label>
          <input
            id="header-search-input"
            className="header__searchInput"
            type="search"
            placeholder="Search products..."
            value={searchQuery}
            onChange={handleSearchChange}
            autoCorrect="off"
            autoCapitalize="none"
            spellCheck={false}
          />
          <button
            type="submit"
            className="header__searchButton"
            aria-label="Search"
          >
            <SearchIcon className="header__searchIcon" />
          </button>
        </form>
      </search>

      <nav className="header__nav" aria-label="Primary">
        {user ? (
          <button
            type="button"
            onClick={handleAuthentication}
            className="header__option header__optionButton"
          >
            <span className="header__optionLine1">
              Hello, {user.email}
            </span>
            <span className="header__optionLine2">Sign out</span>
          </button>
        ) : (
          <Link to="/login" className="header__link">
            <div className="header__option">
              <span className="header__optionLine1">Hello, Guest</span>
              <span className="header__optionLine2">Sign in</span>
            </div>
          </Link>
        )}

        <Link to="/orders" className="header__link">
          <div className="header__option">
            <span className="header__optionLine1">Returns</span>
            <span className="header__optionLine2">&amp; Orders</span>
          </div>
        </Link>

        <div className="header__option header__option--prime">
          <span className="header__optionLine1">Your</span>
          <span className="header__optionLine2">Prime</span>
        </div>

        <Link
          to="/checkout"
          className="header__link header__basketLink"
          aria-label={`Shopping basket with ${basketCount} items`}
        >
          <div className="header__optionBasket">
            <ShoppingBasketIcon />
            <span className="header__optionLine2 header__basketCount">
              {basketCount}
            </span>
          </div>
        </Link>
      </nav>
    </header>
  );
};

export default Header;
