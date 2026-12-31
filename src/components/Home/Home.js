import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import Rating from '@mui/material/Rating';
import Product from '../Product/Product';
import { useStateValue } from '../../State/StateProvider';
import { CATEGORIES, PRODUCTS } from '../../data/products';
import axios from '../../axios';
import './Home.css';

const HERO_SLIDES = [
  {
    title: 'Upgrade Your Tech & Audio',
    subtitle: 'Wireless headphones, mechanical keyboards, 49" gaming monitors, and more.',
    cta: 'Shop Electronics',
    category: 'Electronics',
    image:
      'https://images-na.ssl-images-amazon.com/images/G/01/adlp/builder/BFF-V1-01-Hero-D-6bababd9-ff42-407e-8e71-b6b0012e8def._CB417386616_QL85_V1_.jpg',
    accent: '#131921',
  },
  {
    title: 'Home, Kitchen & Workspace',
    subtitle: 'Barista espresso machines, stand mixers, and ergonomic chairs built to last.',
    cta: 'Shop Home & Kitchen',
    category: 'Home & Kitchen',
    image:
      'https://images-na.ssl-images-amazon.com/images/G/01/adlp/builder/BFF-V1-01-Hero-D-6bababd9-ff42-407e-8e71-b6b0012e8def._CB417386616_QL85_V1_.jpg',
    accent: '#1f3a52',
  },
  {
    title: 'Bestselling Books & Self-Care',
    subtitle: 'Inspiring reads, aromatherapy bath soaks, and daily essentials.',
    cta: 'Shop Books',
    category: 'Books',
    image:
      'https://images-na.ssl-images-amazon.com/images/G/01/adlp/builder/BFF-V1-01-Hero-D-6bababd9-ff42-407e-8e71-b6b0012e8def._CB417386616_QL85_V1_.jpg',
    accent: '#2c2238',
  },
];

const Home = () => {
  const [{ searchQuery, wishlist = [] }, dispatch] = useStateValue();
  const [products, setProducts] = useState(PRODUCTS);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [sortBy, setSortBy] = useState('featured');
  const [minRatingOnly, setMinRatingOnly] = useState(false);
  const [savedOnly, setSavedOnly] = useState(false);
  const [slideIndex, setSlideIndex] = useState(0);
  const [carouselPaused, setCarouselPaused] = useState(false);
  const [quickViewProduct, setQuickViewProduct] = useState(null);
  const [quickViewQty, setQuickViewQty] = useState(1);

  useEffect(() => {
    let active = true;
    axios
      .get('/products')
      .then((res) => {
        if (active && Array.isArray(res.data) && res.data.length > 0) {
          setProducts(res.data);
        }
      })
      .catch(() => {
        // Fallback to local catalog if backend is unavailable
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (carouselPaused) return;
    const timer = setInterval(() => {
      setSlideIndex((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 5500);
    return () => clearInterval(timer);
  }, [carouselPaused]);

  useEffect(() => {
    if (!quickViewProduct) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setQuickViewProduct(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [quickViewProduct]);

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const isFiltered =
    Boolean(normalizedQuery) ||
    selectedCategory !== 'All' ||
    sortBy !== 'featured' ||
    minRatingOnly ||
    savedOnly;

  const visibleProducts = useMemo(() => {
    let list = products;

    if (selectedCategory !== 'All') {
      list = list.filter((item) => item.category === selectedCategory);
    }

    if (savedOnly) {
      list = list.filter((item) => wishlist.includes(item.id));
    }

    if (minRatingOnly) {
      list = list.filter((item) => Number(item.rating) >= 4);
    }

    if (normalizedQuery) {
      list = list.filter((item) =>
        item.title.toLowerCase().includes(normalizedQuery)
      );
    }

    if (sortBy === 'price-asc') {
      list = [...list].sort((a, b) => Number(a.price) - Number(b.price));
    } else if (sortBy === 'price-desc') {
      list = [...list].sort((a, b) => Number(b.price) - Number(a.price));
    } else if (sortBy === 'rating') {
      list = [...list].sort((a, b) => Number(b.rating) - Number(a.rating));
    }

    return list;
  }, [products, selectedCategory, savedOnly, wishlist, minRatingOnly, normalizedQuery, sortBy]);

  const productRows = useMemo(() => {
    const rowsMap = new Map();
    products.forEach((product) => {
      const rowKey = product.row ?? 0;
      if (!rowsMap.has(rowKey)) rowsMap.set(rowKey, []);
      rowsMap.get(rowKey).push(product);
    });
    return Array.from(rowsMap.values());
  }, [products]);

  const resetFilters = () => {
    setSelectedCategory('All');
    setSortBy('featured');
    setMinRatingOnly(false);
    setSavedOnly(false);
    dispatch({ type: 'SET_SEARCH_QUERY', query: '' });
  };

  const openQuickView = (product) => {
    setQuickViewQty(1);
    setQuickViewProduct(product);
  };

  const handleQuickAdd = () => {
    if (!quickViewProduct) return;
    dispatch({
      type: 'ADD_TO_BASKET',
      item: {
        id: quickViewProduct.id,
        title: quickViewProduct.title,
        price: quickViewProduct.price,
        rating: quickViewProduct.rating,
        image: quickViewProduct.image,
        quantity: quickViewQty,
      },
    });
    setQuickViewProduct(null);
  };

  const currentSlide = HERO_SLIDES[slideIndex];

  return (
    <div className="home">
      <div className="home__container">
        {/* Interactive Hero Carousel */}
        <section
          className="home__hero"
          aria-label="Featured promotions"
          onMouseEnter={() => setCarouselPaused(true)}
          onMouseLeave={() => setCarouselPaused(false)}
        >
          <img
            className="home__mainImg"
            src={currentSlide.image}
            alt={currentSlide.title}
          />
          <div className="home__heroOverlay">
            <div className="home__heroCard">
              <h2>{currentSlide.title}</h2>
              <p>{currentSlide.subtitle}</p>
              <button
                type="button"
                className="home__heroCta"
                onClick={() => setSelectedCategory(currentSlide.category)}
              >
                {currentSlide.cta}
              </button>
            </div>
          </div>

          <button
            type="button"
            className="home__heroArrow home__heroArrow--prev"
            aria-label="Previous slide"
            onClick={() =>
              setSlideIndex((prev) => (prev - 1 + HERO_SLIDES.length) % HERO_SLIDES.length)
            }
          >
            &#8249;
          </button>
          <button
            type="button"
            className="home__heroArrow home__heroArrow--next"
            aria-label="Next slide"
            onClick={() => setSlideIndex((prev) => (prev + 1) % HERO_SLIDES.length)}
          >
            &#8250;
          </button>

          <div className="home__heroDots" role="tablist" aria-label="Slide controls">
            {HERO_SLIDES.map((slide, idx) => (
              <button
                key={slide.title}
                type="button"
                role="tab"
                aria-selected={idx === slideIndex}
                aria-label={`Show slide ${idx + 1}: ${slide.title}`}
                className={`home__heroDot ${
                  idx === slideIndex ? 'home__heroDot--active' : ''
                }`}
                onClick={() => setSlideIndex(idx)}
              />
            ))}
          </div>
        </section>

        {/* Interactive Filter & Sort Bar */}
        <div className="home__controls" role="region" aria-label="Catalog filters">
          <div className="home__categories">
            {CATEGORIES.map((category) => (
              <button
                key={category}
                type="button"
                className={`home__categoryBtn ${
                  selectedCategory === category ? 'home__categoryBtn--active' : ''
                }`}
                onClick={() => setSelectedCategory(category)}
              >
                {category}
              </button>
            ))}

            <button
              type="button"
              className={`home__categoryBtn ${
                minRatingOnly ? 'home__categoryBtn--active' : ''
              }`}
              onClick={() => setMinRatingOnly((prev) => !prev)}
            >
              4&#9733; &amp; Up
            </button>

            <button
              type="button"
              className={`home__categoryBtn ${
                savedOnly ? 'home__categoryBtn--active' : ''
              }`}
              onClick={() => setSavedOnly((prev) => !prev)}
            >
              &#9829; Saved ({wishlist.length})
            </button>
          </div>

          <div className="home__sort">
            <label htmlFor="home-sort-select">Sort by:</label>
            <select
              id="home-sort-select"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
            >
              <option value="featured">Featured</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="rating">Top Rated</option>
            </select>
          </div>
        </div>

        {isFiltered ? (
          <section className="home__searchResults" aria-label="Filtered products">
            <div className="home__searchHeader">
              <h1 className="home__searchTitle">
                {normalizedQuery
                  ? `Results for "${searchQuery}" (${visibleProducts.length})`
                  : `${savedOnly ? 'Saved Items' : selectedCategory} (${visibleProducts.length})`}
              </h1>
              <button
                type="button"
                className="home__clearSearch"
                onClick={resetFilters}
              >
                Reset filters
              </button>
            </div>

            {visibleProducts.length > 0 ? (
              <div className="home__grid">
                {visibleProducts.map((product) => (
                  <Product
                    key={product.id}
                    {...product}
                    onQuickView={openQuickView}
                  />
                ))}
              </div>
            ) : (
              <p className="home__emptySearch">
                No products matched your filters. Try another keyword or category.
              </p>
            )}
          </section>
        ) : (
          productRows.map((row, rowIndex) => (
            <div className="home__row" key={rowIndex}>
              {row.map((product) => (
                <Product
                  key={product.id}
                  {...product}
                  onQuickView={openQuickView}
                />
              ))}
            </div>
          ))
        )}
      </div>

      {/* Quick-View Modal */}
      {quickViewProduct && (
        <div
          className="home__modalBackdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="quick-view-title"
          onClick={() => setQuickViewProduct(null)}
        >
          <div className="home__modal" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              className="home__modalClose"
              aria-label="Close quick view"
              onClick={() => setQuickViewProduct(null)}
            >
              &times;
            </button>

            <div className="home__modalBody">
              <img
                src={quickViewProduct.image}
                alt={quickViewProduct.title}
                className="home__modalImage"
              />
              <div className="home__modalInfo">
                {quickViewProduct.category && (
                  <span className="home__modalCategory">
                    {quickViewProduct.category}
                  </span>
                )}
                <h2 id="quick-view-title">{quickViewProduct.title}</h2>
                <div className="home__modalRating">
                  <Rating value={+quickViewProduct.rating} readOnly size="small" />
                  <span>{quickViewProduct.rating} / 5</span>
                </div>
                <p className="home__modalPrice">${quickViewProduct.price}</p>
                <p className="home__modalDesc">{quickViewProduct.description}</p>

                <div className="home__modalActions">
                  <label htmlFor="quick-view-qty" className="visually-hidden">
                    Quantity
                  </label>
                  <select
                    id="quick-view-qty"
                    value={quickViewQty}
                    onChange={(e) => setQuickViewQty(Number(e.target.value))}
                    className="home__modalQty"
                  >
                    {[1, 2, 3, 4, 5].map((q) => (
                      <option key={q} value={q}>
                        Qty: {q}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    className="home__modalAddBtn"
                    onClick={handleQuickAdd}
                  >
                    Add to Basket
                  </button>
                  <Link
                    to={`/product/${quickViewProduct.id}`}
                    className="home__modalDetailLink"
                    onClick={() => setQuickViewProduct(null)}
                  >
                    Full details
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Home;
