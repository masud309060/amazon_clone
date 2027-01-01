import React from 'react';
import './Footer.css';
import VerticalAlignTopIcon from '@mui/icons-material/VerticalAlignTop';

const Footer = () => {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="footer">
      <button type="button" className="scroll__top" onClick={scrollToTop}>
        Back to top <VerticalAlignTopIcon fontSize="small" />
      </button>

      <div className="footer__container">
        <div className="footer__column">
          <h3>Get to Know Us</h3>
          <ul>
            <li>Careers</li>
            <li>Blog</li>
            <li>About Ama Shop Online</li>
            <li>Sustainability</li>
            <li>Investor Relations</li>
            <li>Smart Devices</li>
            <li>Store Tours</li>
          </ul>
        </div>

        <div className="footer__column">
          <h3>Make Money with Us</h3>
          <ul>
            <li>Sell products on Ama Shop Online</li>
            <li>Sell apps on Ama Shop Online</li>
            <li>Become an Affiliate</li>
            <li>Advertise Your Products</li>
            <li>Self-Publish with Us</li>
            <li>Host a Pickup Hub</li>
          </ul>
        </div>

        <div className="footer__column">
          <h3>Payment Products</h3>
          <ul>
            <li>Business Card</li>
            <li>Shop with Points</li>
            <li>Reload Your Balance</li>
            <li>Currency Converter</li>
          </ul>
        </div>

        <div className="footer__column">
          <h3>Let Us Help You</h3>
          <ul>
            <li>Your Account</li>
            <li>Your Orders</li>
            <li>Shipping Rates &amp; Policies</li>
            <li>Manage Your Content and Devices</li>
            <li>Customer Help</li>
          </ul>
        </div>
      </div>

      <div className="footer__last">
        <small>
          Md Masud Rana &copy; 1996-{new Date().getFullYear()}, Ama Shop Online
        </small>
      </div>
    </footer>
  );
};

export default Footer;
