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
            <li>About Amazon</li>
            <li>Sustainability</li>
            <li>Investor Relations</li>
            <li>Amazon Devices</li>
            <li>Amazon Tours</li>
          </ul>
        </div>

        <div className="footer__column">
          <h3>Make Money with Us</h3>
          <ul>
            <li>Sell products on Amazon</li>
            <li>Sell apps on Amazon</li>
            <li>Become an Affiliate</li>
            <li>Advertise Your Products</li>
            <li>Self-Publish with Us</li>
            <li>Host an Amazon Hub</li>
          </ul>
        </div>

        <div className="footer__column">
          <h3>Amazon Payment Products</h3>
          <ul>
            <li>Amazon Business Card</li>
            <li>Shop with Points</li>
            <li>Reload Your Balance</li>
            <li>Amazon Currency Converter</li>
          </ul>
        </div>

        <div className="footer__column">
          <h3>Let Us Help You</h3>
          <ul>
            <li>Amazon and COVID-19</li>
            <li>Your Account</li>
            <li>Your Orders</li>
            <li>Shipping Rates &amp; Policies</li>
            <li>Manage Your Content and Devices</li>
            <li>Amazon Assistant Help</li>
          </ul>
        </div>
      </div>

      <div className="footer__last">
        <small>
          Md Masud Rana &copy; 1996-{new Date().getFullYear()}, Amazon Clone
        </small>
      </div>
    </footer>
  );
};

export default Footer;
