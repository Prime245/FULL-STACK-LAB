import React from 'react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useNotification } from '../context/NotificationContext';
import { useShop } from '../context/ShopContext';
import ProductCard from './ProductCard';

export default function ProductSection() {
  const {
    products,
    loadingProducts,
    searchQuery,
    setSearchQuery,
    sortBy,
    setSortBy,
    dbStatus,
    openModal,
    deleteProduct,
  } = useShop();
  const { addToCart, quantityByProductId } = useCart();
  const { isAuthenticated } = useAuth();
  const { notify } = useNotification();

  const handleOpenAddProduct = () => {
    if (!isAuthenticated) {
      notify('Please log in or sign up to add a new product.', 'info');
      openModal('login');
      return;
    }
    openModal('addProduct');
  };

  return (
    <section id="products" className="container py-5">
      <div className="d-flex flex-wrap justify-content-between align-items-end gap-3 mb-4">
        <div>
          <h2 className="fw-bold mb-1">Featured Products</h2>
          <p className="text-secondary mb-0">
            {dbStatus === 'connected'
              ? 'Connected live to NestJS REST API & Neon PostgreSQL.'
              : 'Managed via React state (start NestJS backend for live API persistence).'}
          </p>
        </div>

        <div className="d-flex flex-wrap align-items-center gap-2">
          <input
            type="search"
            className="form-control"
            style={{ width: '230px' }}
            placeholder="Search products..."
            aria-label="Search products"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />

          <select
            className="form-select"
            style={{ width: '185px' }}
            aria-label="Sort products"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
          >
            <option value="default">Sort: Featured</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
            <option value="name-asc">Name: A to Z</option>
          </select>

          <button
            type="button"
            className="btn btn-outline-primary"
            onClick={handleOpenAddProduct}
          >
            + Add Product
          </button>
        </div>
      </div>

      {loadingProducts && products.length === 0 ? (
        <div className="text-center py-5 text-secondary">
          <div className="spinner-border spinner-border-sm me-2" role="status" />
          Loading products...
        </div>
      ) : products.length > 0 ? (
        <div className="row g-4">
          {products.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              inCartQuantity={quantityByProductId[product.id] || 0}
              onAddToCart={addToCart}
              canManage={isAuthenticated}
              onEdit={(item) => openModal('editProduct', item)}
              onDelete={deleteProduct}
            />
          ))}
        </div>
      ) : (
        <div className="text-center py-5 bg-white rounded-3 shadow-sm">
          <p className="text-secondary mb-2">
            No products matched &ldquo;{searchQuery}&rdquo;.
          </p>
          <button
            type="button"
            className="btn btn-sm btn-outline-secondary"
            onClick={() => setSearchQuery('')}
          >
            Reset Search
          </button>
        </div>
      )}
    </section>
  );
}
