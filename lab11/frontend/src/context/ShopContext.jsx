import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
} from 'react';
import { apiRequest } from '../api/shopnestApi';
import { SEED_PRODUCTS, SEED_REVIEWS } from '../utils/formatters';
import { useAuth } from './AuthContext';
import { useNotification } from './NotificationContext';

const ShopContext = createContext(null);

const initialShopState = {
  catalog: [], // full unfiltered product catalog
  products: [], // displayed products (after server/local search)
  reviews: [],
  orders: [],
  searchQuery: '',
  sortBy: 'default', // 'default' | 'price-asc' | 'price-desc' | 'name-asc'
  dbStatus: 'checking', // 'checking' | 'connected' | 'offline'
  dbInfo: null,
  loadingProducts: true,
  loadingOrders: false,
  activeModal: null, // null | 'login' | 'signup' | 'cart' | 'checkout' | 'review' | 'orders' | 'addProduct'
  showStateInspector: false,
};

function shopReducer(state, action) {
  switch (action.type) {
    case 'SET_DB_HEALTH':
      return {
        ...state,
        dbStatus: action.payload.status,
        dbInfo: action.payload.info || null,
      };
    case 'SET_LOADING_PRODUCTS':
      return { ...state, loadingProducts: action.payload };
    case 'SET_CATALOG_AND_PRODUCTS':
      return {
        ...state,
        catalog: action.payload,
        products: action.payload,
        loadingProducts: false,
      };
    case 'SET_PRODUCTS':
      return {
        ...state,
        products: action.payload,
        loadingProducts: false,
      };
    case 'ADD_PRODUCT': {
      const updatedCatalog = [...state.catalog, action.payload];
      return {
        ...state,
        catalog: updatedCatalog,
        products: [...state.products, action.payload],
      };
    }
    case 'SET_REVIEWS':
      return { ...state, reviews: action.payload };
    case 'PREPEND_REVIEW':
      return { ...state, reviews: [action.payload, ...state.reviews] };
    case 'SET_SEARCH_QUERY':
      return { ...state, searchQuery: action.payload };
    case 'SET_SORT_BY':
      return { ...state, sortBy: action.payload };
    case 'SET_LOADING_ORDERS':
      return { ...state, loadingOrders: action.payload };
    case 'SET_ORDERS':
      return { ...state, orders: action.payload, loadingOrders: false };
    case 'PREPEND_ORDER':
      return { ...state, orders: [action.payload, ...state.orders] };
    case 'OPEN_MODAL':
      return { ...state, activeModal: action.payload };
    case 'CLOSE_MODAL':
      return { ...state, activeModal: null };
    case 'TOGGLE_STATE_INSPECTOR':
      return { ...state, showStateInspector: !state.showStateInspector };
    default:
      return state;
  }
}

export function ShopProvider({ children }) {
  const [state, dispatch] = useReducer(shopReducer, initialShopState);
  const { user, token, isOfflineMode } = useAuth();
  const { notify } = useNotification();

  const openModal = useCallback((modalName) => {
    dispatch({ type: 'OPEN_MODAL', payload: modalName });
  }, []);

  const closeModal = useCallback(() => {
    dispatch({ type: 'CLOSE_MODAL' });
  }, []);

  const toggleStateInspector = useCallback(() => {
    dispatch({ type: 'TOGGLE_STATE_INSPECTOR' });
  }, []);

  const checkDatabaseHealth = useCallback(async () => {
    dispatch({ type: 'SET_DB_HEALTH', payload: { status: 'checking', info: null } });
    try {
      const info = await apiRequest('/health');
      dispatch({ type: 'SET_DB_HEALTH', payload: { status: 'connected', info } });
      return true;
    } catch {
      dispatch({ type: 'SET_DB_HEALTH', payload: { status: 'offline', info: null } });
      return false;
    }
  }, []);

  const loadProducts = useCallback(
    async (query = '') => {
      const trimmed = query.trim();
      dispatch({ type: 'SET_LOADING_PRODUCTS', payload: true });
      try {
        const qs = trimmed ? `?search=${encodeURIComponent(trimmed)}` : '';
        const list = await apiRequest(`/products${qs}`);
        if (!trimmed) {
          dispatch({ type: 'SET_CATALOG_AND_PRODUCTS', payload: list });
        } else {
          dispatch({ type: 'SET_PRODUCTS', payload: list });
        }
      } catch (err) {
        if (err.isNetworkError) {
          const baseCatalog = state.catalog.length ? state.catalog : SEED_PRODUCTS;
          if (!state.catalog.length) {
            dispatch({ type: 'SET_CATALOG_AND_PRODUCTS', payload: SEED_PRODUCTS });
          }
          if (trimmed) {
            const lower = trimmed.toLowerCase();
            dispatch({
              type: 'SET_PRODUCTS',
              payload: baseCatalog.filter((p) =>
                p.name.toLowerCase().includes(lower),
              ),
            });
          } else {
            dispatch({ type: 'SET_PRODUCTS', payload: baseCatalog });
          }
          dispatch({ type: 'SET_DB_HEALTH', payload: { status: 'offline', info: null } });
        } else {
          dispatch({ type: 'SET_LOADING_PRODUCTS', payload: false });
          notify(`Could not load products: ${err.message}`, 'danger');
        }
      }
    },
    [state.catalog, notify],
  );

  const loadReviews = useCallback(async () => {
    try {
      const list = await apiRequest('/reviews');
      dispatch({ type: 'SET_REVIEWS', payload: list });
    } catch (err) {
      if (err.isNetworkError) {
        dispatch({ type: 'SET_REVIEWS', payload: SEED_REVIEWS });
      }
    }
  }, []);

  // Initial load of DB health, catalog, and reviews
  useEffect(() => {
    checkDatabaseHealth();
    loadProducts('');
    loadReviews();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Debounced reactive search effect whenever searchQuery state changes
  useEffect(() => {
    const timer = setTimeout(() => {
      loadProducts(state.searchQuery);
    }, 220);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.searchQuery]);

  const setSearchQuery = useCallback((value) => {
    dispatch({ type: 'SET_SEARCH_QUERY', payload: value });
  }, []);

  const setSortBy = useCallback((value) => {
    dispatch({ type: 'SET_SORT_BY', payload: value });
  }, []);

  const addProduct = useCallback(
    async ({ name, price, icon, description }) => {
      if (!user) {
        openModal('login');
        throw new Error('Please log in to add a product.');
      }

      try {
        if (isOfflineMode || state.dbStatus === 'offline') {
          const localProduct = {
            id: Date.now(),
            name: name.trim(),
            price: Number(price),
            icon: icon?.trim() || '🛍️',
            description: description.trim(),
          };
          dispatch({ type: 'ADD_PRODUCT', payload: localProduct });
          notify(`${localProduct.name} added to React catalog state.`);
          return localProduct;
        }

        const created = await apiRequest('/products', {
          method: 'POST',
          token,
          body: {
            name: name.trim(),
            price: Number(price),
            icon: icon?.trim() || '🛍️',
            description: description.trim(),
          },
        });
        dispatch({ type: 'ADD_PRODUCT', payload: created });
        checkDatabaseHealth();
        notify(`${created.name} saved to Neon PostgreSQL!`);
        return created;
      } catch (err) {
        if (err.isNetworkError) {
          const localProduct = {
            id: Date.now(),
            name: name.trim(),
            price: Number(price),
            icon: icon?.trim() || '🛍️',
            description: description.trim(),
          };
          dispatch({ type: 'ADD_PRODUCT', payload: localProduct });
          notify(`${localProduct.name} added to local React state.`, 'info');
          return localProduct;
        }
        throw err;
      }
    },
    [user, token, isOfflineMode, state.dbStatus, openModal, notify, checkDatabaseHealth],
  );

  const addReview = useCallback(
    async ({ rating, comment }) => {
      if (!user) {
        openModal('login');
        throw new Error('Please log in to submit a review.');
      }

      try {
        if (isOfflineMode || state.dbStatus === 'offline') {
          const localReview = {
            id: `local-rev-${Date.now()}`,
            author: user.name,
            rating: Number(rating),
            comment: comment.trim(),
            createdAt: new Date().toISOString(),
          };
          dispatch({ type: 'PREPEND_REVIEW', payload: localReview });
          notify('Review added to React state!');
          return localReview;
        }

        const saved = await apiRequest('/reviews', {
          method: 'POST',
          token,
          body: { rating: Number(rating), comment: comment.trim() },
        });
        dispatch({ type: 'PREPEND_REVIEW', payload: saved });
        checkDatabaseHealth();
        notify('Your review has been saved to PostgreSQL!');
        return saved;
      } catch (err) {
        if (err.isNetworkError) {
          const localReview = {
            id: `local-rev-${Date.now()}`,
            author: user.name,
            rating: Number(rating),
            comment: comment.trim(),
            createdAt: new Date().toISOString(),
          };
          dispatch({ type: 'PREPEND_REVIEW', payload: localReview });
          notify('Review saved in local React state.', 'info');
          return localReview;
        }
        throw err;
      }
    },
    [user, token, isOfflineMode, state.dbStatus, openModal, notify, checkDatabaseHealth],
  );

  const loadOrders = useCallback(async () => {
    if (!user) return;
    dispatch({ type: 'SET_LOADING_ORDERS', payload: true });
    try {
      if (isOfflineMode || state.dbStatus === 'offline') {
        dispatch({ type: 'SET_LOADING_ORDERS', payload: false });
        return;
      }
      const orders = await apiRequest('/orders', { token });
      dispatch({ type: 'SET_ORDERS', payload: orders });
    } catch (err) {
      dispatch({ type: 'SET_LOADING_ORDERS', payload: false });
      if (!err.isNetworkError) {
        notify(err.message, 'danger');
      }
    }
  }, [user, token, isOfflineMode, state.dbStatus, notify]);

  const placeOrder = useCallback(
    async ({ name, email, phone, address, paymentMethod }, cartSnapshot, cartTotal) => {
      if (!user) {
        openModal('login');
        throw new Error('Please log in to place an order.');
      }

      if (isOfflineMode || state.dbStatus === 'offline') {
        const localOrder = {
          id: 'SN-' + Date.now().toString().slice(-8),
          items: cartSnapshot,
          total: cartTotal,
          shipping: {
            name: name.trim(),
            email: email.trim(),
            phone: phone.trim(),
            address: address.trim(),
          },
          paymentMethod: paymentMethod || 'Cash on Delivery (Demo)',
          status: 'confirmed',
          createdAt: new Date().toISOString(),
        };
        dispatch({ type: 'PREPEND_ORDER', payload: localOrder });
        return localOrder;
      }

      const savedOrder = await apiRequest('/orders', {
        method: 'POST',
        token,
        body: {
          name: name.trim(),
          email: email.trim(),
          phone: phone.trim(),
          address: address.trim(),
          paymentMethod: paymentMethod || 'Cash on Delivery (Demo)',
        },
      });
      dispatch({ type: 'PREPEND_ORDER', payload: savedOrder });
      checkDatabaseHealth();
      return savedOrder;
    },
    [user, token, isOfflineMode, state.dbStatus, openModal, checkDatabaseHealth],
  );

  // Derived sorted products via useMemo
  const displayedProducts = useMemo(() => {
    const copy = [...state.products];
    switch (state.sortBy) {
      case 'price-asc':
        return copy.sort((a, b) => a.price - b.price);
      case 'price-desc':
        return copy.sort((a, b) => b.price - a.price);
      case 'name-asc':
        return copy.sort((a, b) => a.name.localeCompare(b.name));
      default:
        return copy;
    }
  }, [state.products, state.sortBy]);

  // Derived average review rating via useMemo
  const averageRating = useMemo(() => {
    if (!state.reviews.length) return 0;
    const sum = state.reviews.reduce((acc, r) => acc + Number(r.rating || 0), 0);
    return (sum / state.reviews.length).toFixed(1);
  }, [state.reviews]);

  return (
    <ShopContext.Provider
      value={{
        catalog: state.catalog,
        products: displayedProducts,
        reviews: state.reviews,
        averageRating,
        orders: state.orders,
        searchQuery: state.searchQuery,
        sortBy: state.sortBy,
        dbStatus: state.dbStatus,
        dbInfo: state.dbInfo,
        loadingProducts: state.loadingProducts,
        loadingOrders: state.loadingOrders,
        activeModal: state.activeModal,
        showStateInspector: state.showStateInspector,
        setSearchQuery,
        setSortBy,
        openModal,
        closeModal,
        toggleStateInspector,
        checkDatabaseHealth,
        loadProducts,
        addProduct,
        addReview,
        loadOrders,
        placeOrder,
      }}
    >
      {children}
    </ShopContext.Provider>
  );
}

export function useShop() {
  const ctx = useContext(ShopContext);
  if (!ctx) {
    throw new Error('useShop must be used within a ShopProvider');
  }
  return ctx;
}
