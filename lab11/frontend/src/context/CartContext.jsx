import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
} from 'react';
import { apiRequest } from '../api/shopnestApi';
import { MAX_CART_QTY } from '../utils/formatters';
import { useAuth } from './AuthContext';
import { useNotification } from './NotificationContext';
import { useShop } from './ShopContext';

const GUEST_CART_KEY = 'shopnestGuestCart';

const CartContext = createContext(null);

const initialCartState = {
  items: [], // [{ productId, name, icon, price, quantity, subtotal }]
  loading: false,
  lastAction: 'INIT',
};

function cartReducer(state, action) {
  switch (action.type) {
    case 'CART_SET_LOADING':
      return { ...state, loading: action.payload };

    case 'CART_SET_ITEMS':
      return {
        ...state,
        items: action.payload,
        loading: false,
        lastAction: action.meta || 'CART_SET_ITEMS',
      };

    case 'LOCAL_ADD_ITEM': {
      const product = action.payload;
      const existing = state.items.find((i) => i.productId === product.id);
      let nextItems;
      if (existing) {
        const nextQty = Math.min(MAX_CART_QTY, existing.quantity + 1);
        nextItems = state.items.map((item) =>
          item.productId === product.id
            ? { ...item, quantity: nextQty, subtotal: item.price * nextQty }
            : item,
        );
      } else {
        nextItems = [
          ...state.items,
          {
            productId: product.id,
            name: product.name,
            icon: product.icon,
            price: product.price,
            quantity: 1,
            subtotal: product.price,
          },
        ];
      }
      return { ...state, items: nextItems, lastAction: `ADD(${product.name})` };
    }

    case 'LOCAL_UPDATE_QTY': {
      const { productId, quantity } = action.payload;
      return {
        ...state,
        items: state.items.map((item) =>
          item.productId === productId
            ? { ...item, quantity, subtotal: item.price * quantity }
            : item,
        ),
        lastAction: `UPDATE_QTY(#${productId}=${quantity})`,
      };
    }

    case 'LOCAL_REMOVE_ITEM':
      return {
        ...state,
        items: state.items.filter((item) => item.productId !== action.payload),
        lastAction: `REMOVE(#${action.payload})`,
      };

    case 'CART_CLEAR':
      return { ...state, items: [], loading: false, lastAction: 'CART_CLEAR' };

    default:
      return state;
  }
}

function readGuestCartFromStorage(catalog) {
  try {
    const raw = JSON.parse(localStorage.getItem(GUEST_CART_KEY) || '[]');
    if (!Array.isArray(raw)) return [];
    return raw
      .map((entry) => {
        const product = catalog.find((p) => p.id === entry.productId);
        const qty = Number(entry.quantity);
        if (!product || !Number.isInteger(qty) || qty < 1) return null;
        const clamped = Math.min(MAX_CART_QTY, qty);
        return {
          productId: product.id,
          name: product.name,
          icon: product.icon,
          price: product.price,
          quantity: clamped,
          subtotal: product.price * clamped,
        };
      })
      .filter(Boolean);
  } catch {
    return [];
  }
}

function writeGuestCartToStorage(items) {
  try {
    const minimal = items.map((i) => ({
      productId: i.productId,
      quantity: i.quantity,
    }));
    localStorage.setItem(GUEST_CART_KEY, JSON.stringify(minimal));
  } catch {
    // ignore storage quota errors
  }
}

export function CartProvider({ children }) {
  const [state, dispatch] = useReducer(cartReducer, initialCartState);
  const { user, token, isOfflineMode, initializing, logout } = useAuth();
  const { catalog, dbStatus } = useShop();
  const { notify } = useNotification();

  const useServerCart = Boolean(user && token && !isOfflineMode && dbStatus !== 'offline');

  // Synchronize guest cart -> PostgreSQL upon login/signup, then load user cart
  const refreshCart = useCallback(async () => {
    if (initializing) return;

    if (!useServerCart) {
      if (catalog.length > 0) {
        const guestItems = readGuestCartFromStorage(catalog);
        dispatch({
          type: 'CART_SET_ITEMS',
          payload: guestItems,
          meta: 'LOAD_LOCAL_CART',
        });
      }
      return;
    }

    dispatch({ type: 'CART_SET_LOADING', payload: true });
    try {
      // Sync any pending guest items into PostgreSQL cart first
      const pendingGuest = JSON.parse(localStorage.getItem(GUEST_CART_KEY) || '[]');
      if (Array.isArray(pendingGuest) && pendingGuest.length > 0) {
        for (const g of pendingGuest) {
          if (g && Number.isInteger(g.productId) && Number.isInteger(g.quantity) && g.quantity >= 1) {
            await apiRequest('/cart/items', {
              method: 'POST',
              token,
              body: {
                productId: g.productId,
                quantity: Math.min(MAX_CART_QTY, g.quantity),
              },
            }).catch(() => {});
          }
        }
        localStorage.removeItem(GUEST_CART_KEY);
      }

      const data = await apiRequest('/cart', { token });
      dispatch({
        type: 'CART_SET_ITEMS',
        payload: data.items || [],
        meta: 'SYNC_POSTGRES_CART',
      });
    } catch (err) {
      dispatch({ type: 'CART_SET_LOADING', payload: false });
      if (err.status === 401) {
        logout(true);
      }
    }
  }, [initializing, useServerCart, catalog, token, logout]);

  useEffect(() => {
    refreshCart();
  }, [refreshCart]);

  // Persist local/guest cart changes to localStorage
  useEffect(() => {
    if (!useServerCart && !initializing && catalog.length > 0) {
      writeGuestCartToStorage(state.items);
    }
  }, [state.items, useServerCart, initializing, catalog.length]);

  const addToCart = useCallback(
    async (product) => {
      if (!product) return;

      const existing = state.items.find((i) => i.productId === product.id);
      if (existing && existing.quantity >= MAX_CART_QTY) {
        notify(`Maximum quantity is ${MAX_CART_QTY} per product.`, 'warning');
        return;
      }

      if (!useServerCart) {
        dispatch({ type: 'LOCAL_ADD_ITEM', payload: product });
        notify(`${product.name} added to cart.`);
        return;
      }

      try {
        const data = await apiRequest('/cart/items', {
          method: 'POST',
          token,
          body: { productId: product.id, quantity: 1 },
        });
        dispatch({
          type: 'CART_SET_ITEMS',
          payload: data.items || [],
          meta: `PG_ADD(${product.name})`,
        });
        notify(`${product.name} saved to your PostgreSQL cart.`);
      } catch (err) {
        notify(err.message, 'danger');
      }
    },
    [state.items, useServerCart, token, notify],
  );

  const updateQuantity = useCallback(
    async (productId, rawValue) => {
      const quantity = Number(rawValue);
      if (!Number.isInteger(quantity) || quantity < 1 || quantity > MAX_CART_QTY) {
        notify(`Enter a whole quantity between 1 and ${MAX_CART_QTY}.`, 'warning');
        return;
      }

      if (!useServerCart) {
        dispatch({
          type: 'LOCAL_UPDATE_QTY',
          payload: { productId, quantity },
        });
        return;
      }

      try {
        const data = await apiRequest(`/cart/items/${productId}`, {
          method: 'PATCH',
          token,
          body: { quantity },
        });
        dispatch({
          type: 'CART_SET_ITEMS',
          payload: data.items || [],
          meta: `PG_UPDATE_QTY(#${productId}=${quantity})`,
        });
      } catch (err) {
        notify(err.message, 'danger');
        refreshCart();
      }
    },
    [useServerCart, token, notify, refreshCart],
  );

  const removeFromCart = useCallback(
    async (productId) => {
      if (!useServerCart) {
        dispatch({ type: 'LOCAL_REMOVE_ITEM', payload: productId });
        return;
      }

      try {
        const data = await apiRequest(`/cart/items/${productId}`, {
          method: 'DELETE',
          token,
        });
        dispatch({
          type: 'CART_SET_ITEMS',
          payload: data.items || [],
          meta: `PG_REMOVE(#${productId})`,
        });
      } catch (err) {
        notify(err.message, 'danger');
      }
    },
    [useServerCart, token, notify],
  );

  const clearCart = useCallback(
    async ({ localOnly = false } = {}) => {
      if (!useServerCart || localOnly) {
        localStorage.removeItem(GUEST_CART_KEY);
        dispatch({ type: 'CART_CLEAR' });
        return;
      }

      try {
        await apiRequest('/cart', { method: 'DELETE', token });
        dispatch({ type: 'CART_CLEAR' });
      } catch (err) {
        notify(err.message, 'danger');
      }
    },
    [useServerCart, token, notify],
  );

  // Memoized derived state
  const totalItems = useMemo(
    () => state.items.reduce((sum, item) => sum + item.quantity, 0),
    [state.items],
  );

  const cartTotal = useMemo(
    () => state.items.reduce((sum, item) => sum + item.price * item.quantity, 0),
    [state.items],
  );

  const quantityByProductId = useMemo(() => {
    const map = {};
    for (const item of state.items) {
      map[item.productId] = item.quantity;
    }
    return map;
  }, [state.items]);

  return (
    <CartContext.Provider
      value={{
        items: state.items,
        loading: state.loading,
        lastAction: state.lastAction,
        isPersistedInPostgres: useServerCart,
        totalItems,
        cartTotal,
        quantityByProductId,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
        refreshCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return ctx;
}
