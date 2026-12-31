import React, { useEffect, useMemo, useState } from 'react';
import Product from '../Product/Product';
import { useStateValue } from '../../State/StateProvider';
import { CATEGORIES, PRODUCTS } from '../../data/products';
import axios from '../../axios';
import './Home.css';

const Home = () => {
  const [{ searchQuery }, dispatch] = useStateValue();
  const [products, setProducts] = useState(PRODUCTS);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [sortBy, setSortBy] = useState('featured');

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

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const isFiltered =
    Boolean(normalizedQuery) || selectedCategory !== 'All' || sortBy !== 'featured';

  const visibleProducts = useMemo(() => {
    let list = products;

    if (selectedCategory !== 'All') {
      list = list.filter((item) => item.category === selectedCategory);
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
  }, [products, selectedCategory, normalizedQuery, sortBy]);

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
    dispatch({ type: 'SET_SEARCH_QUERY', query: '' });
  };

  return (
    <div className="home">
      <div className="home__container">
        <img
          className="home__mainImg"
          src="https://images-na.ssl-images-amazon.com/images/G/01/adlp/builder/BFF-V1-01-Hero-D-6bababd9-ff42-407e-8e71-b6b0012e8def._CB417386616_QL85_V1_.jpg"
          alt="Featured deals banner"
        />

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
                  : `${selectedCategory} (${visibleProducts.length})`}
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
                  <Product key={product.id} {...product} />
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
                <Product key={product.id} {...product} />
              ))}
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default Home;
