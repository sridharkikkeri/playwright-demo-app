import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  ActivityItem,
  AppSettings,
  AuthUser,
  CartItem,
  ManagedUser,
  OrderRecord,
  Product,
  ToastMessage,
} from '../types';
import {
  DEFAULT_AUTH_USERS,
  DEFAULT_SETTINGS,
  PROMO_CODES,
  SEED_ACTIVITIES,
  SEED_PRODUCTS,
  SEED_USERS,
} from '../data/seedData';

const STORAGE_KEY = 'meridian_platform_state_v3';

interface PersistedState {
  authUsers: AuthUser[];
  currentUser: AuthUser | null;
  users: ManagedUser[];
  products: Product[];
  cart: CartItem[];
  appliedPromo: string | null;
  orders: OrderRecord[];
  activities: ActivityItem[];
  settings: AppSettings;
}

function loadInitialState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PersistedState>;
      return {
        authUsers: parsed.authUsers?.length ? parsed.authUsers : DEFAULT_AUTH_USERS,
        currentUser: parsed.currentUser ?? null,
        users: parsed.users?.length ? parsed.users : SEED_USERS,
        products: parsed.products?.length ? parsed.products : SEED_PRODUCTS,
        cart: parsed.cart ?? [
          { productId: 'PRD-101', quantity: 1, selectedColor: 'Midnight Blue' },
          { productId: 'PRD-102', quantity: 1, selectedColor: 'Graphite' },
        ],
        appliedPromo: parsed.appliedPromo ?? null,
        orders: parsed.orders ?? [],
        activities: parsed.activities?.length ? parsed.activities : SEED_ACTIVITIES,
        settings: parsed.settings ? { ...DEFAULT_SETTINGS, ...parsed.settings } : DEFAULT_SETTINGS,
      };
    }
  } catch {
    // ignore storage errors
  }
  return {
    authUsers: DEFAULT_AUTH_USERS,
    currentUser: null,
    users: SEED_USERS,
    products: SEED_PRODUCTS,
    cart: [
      { productId: 'PRD-101', quantity: 1, selectedColor: 'Midnight Blue' },
      { productId: 'PRD-102', quantity: 1, selectedColor: 'Graphite' },
    ],
    appliedPromo: null,
    orders: [],
    activities: SEED_ACTIVITIES,
    settings: DEFAULT_SETTINGS,
  };
}

interface AppContextValue {
  currentUser: AuthUser | null;
  users: ManagedUser[];
  products: Product[];
  cart: CartItem[];
  cartCount: number;
  appliedPromo: string | null;
  orders: OrderRecord[];
  activities: ActivityItem[];
  settings: AppSettings;
  toasts: ToastMessage[];
  login: (email: string, password: string) => Promise<{ ok: boolean; error?: string }>;
  register: (payload: Omit<AuthUser, 'id'>) => Promise<{ ok: boolean; error?: string }>;
  logout: () => void;
  addUser: (user: Omit<ManagedUser, 'id' | 'joinedDate' | 'lastActive'>) => void;
  updateUser: (id: string, updates: Partial<ManagedUser>) => void;
  deleteUser: (id: string) => void;
  addToCart: (productId: string, selectedColor: string, quantity?: number) => void;
  updateCartQuantity: (productId: string, selectedColor: string, quantity: number) => void;
  removeFromCart: (productId: string, selectedColor: string) => void;
  clearCart: () => void;
  applyPromoCode: (code: string) => { ok: boolean; message: string };
  removePromoCode: () => void;
  placeOrder: (shippingName: string, shippingAddress: string, paymentMethod: string) => Promise<OrderRecord>;
  updateSettings: <K extends keyof AppSettings>(section: K, values: Partial<AppSettings[K]>) => void;
  toggleTheme: () => void;
  addToast: (title: string, description?: string, variant?: ToastMessage['variant']) => void;
  dismissToast: (id: string) => void;
  resetDemoData: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<PersistedState>(loadInitialState);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore quota issues
    }
  }, [state]);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', state.settings.appearance.theme);
    document.documentElement.setAttribute(
      'data-animations',
      state.settings.appearance.animationsEnabled ? 'on' : 'off'
    );
  }, [state.settings.appearance.theme, state.settings.appearance.animationsEnabled]);

  const addToast = (
    title: string,
    description?: string,
    variant: ToastMessage['variant'] = 'success'
  ) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { id, title, description, variant }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3800);
  };

  const dismissToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const prependActivity = (
    prev: ActivityItem[],
    actor: string,
    action: string,
    target: string,
    type: ActivityItem['type']
  ): ActivityItem[] => [
    {
      id: `ACT-${Date.now()}`,
      actor,
      action,
      target,
      timestamp: 'Just now',
      type,
    },
    ...prev.slice(0, 14),
  ];

  const login = async (email: string, password: string): Promise<{ ok: boolean; error?: string }> => {
    await new Promise((r) => setTimeout(r, 320));
    const normalized = email.trim().toLowerCase();
    const matched = state.authUsers.find(
      (u) => u.email.toLowerCase() === normalized && u.password === password
    );
    if (!matched) {
      return { ok: false, error: 'Invalid email or password. Please check your credentials.' };
    }
    setState((prev) => ({
      ...prev,
      currentUser: matched,
      settings: {
        ...prev.settings,
        profile: {
          ...prev.settings.profile,
          displayName: matched.name,
          email: matched.email,
        },
      },
    }));
    addToast('Welcome back', `Signed in as ${matched.name}`, 'success');
    return { ok: true };
  };

  const register = async (payload: Omit<AuthUser, 'id'>): Promise<{ ok: boolean; error?: string }> => {
    await new Promise((r) => setTimeout(r, 360));
    const normalized = payload.email.trim().toLowerCase();
    if (state.authUsers.some((u) => u.email.toLowerCase() === normalized)) {
      return { ok: false, error: 'An account with this email already exists.' };
    }
    const newAuthUser: AuthUser = {
      ...payload,
      id: `usr-${Date.now()}`,
      email: normalized,
    };
    const newManaged: ManagedUser = {
      id: `U-${Math.floor(1020 + Math.random() * 8900)}`,
      name: payload.name.trim(),
      email: normalized,
      role: payload.role,
      department: payload.department,
      status: 'Active',
      joinedDate: new Date().toISOString().slice(0, 10),
      lastActive: 'Just now',
    };
    setState((prev) => ({
      ...prev,
      authUsers: [...prev.authUsers, newAuthUser],
      currentUser: newAuthUser,
      users: [newManaged, ...prev.users],
      activities: prependActivity(
        prev.activities,
        newAuthUser.name,
        'created a new account in',
        newAuthUser.department,
        'user'
      ),
      settings: {
        ...prev.settings,
        profile: {
          ...prev.settings.profile,
          displayName: newAuthUser.name,
          email: newAuthUser.email,
        },
      },
    }));
    addToast('Account created', `Welcome to Meridian, ${newAuthUser.name}!`, 'success');
    return { ok: true };
  };

  const logout = () => {
    setState((prev) => ({ ...prev, currentUser: null }));
    addToast('Signed out', 'You have been securely logged out.', 'info');
  };

  const addUser = (user: Omit<ManagedUser, 'id' | 'joinedDate' | 'lastActive'>) => {
    const created: ManagedUser = {
      ...user,
      id: `U-${Math.floor(1020 + Math.random() * 8900)}`,
      joinedDate: new Date().toISOString().slice(0, 10),
      lastActive: user.status === 'Invited' ? 'Pending' : 'Just now',
    };
    setState((prev) => ({
      ...prev,
      users: [created, ...prev.users],
      activities: prependActivity(
        prev.activities,
        prev.currentUser?.name ?? 'Admin',
        'added team member',
        created.name,
        'user'
      ),
    }));
    addToast('User added', `${created.name} has been added to the directory.`, 'success');
  };

  const updateUser = (id: string, updates: Partial<ManagedUser>) => {
    setState((prev) => {
      const target = prev.users.find((u) => u.id === id);
      return {
        ...prev,
        users: prev.users.map((u) => (u.id === id ? { ...u, ...updates } : u)),
        activities: prependActivity(
          prev.activities,
          prev.currentUser?.name ?? 'Admin',
          'updated profile for',
          updates.name ?? target?.name ?? id,
          'user'
        ),
      };
    });
    addToast('User updated', 'Member record saved successfully.', 'success');
  };

  const deleteUser = (id: string) => {
    setState((prev) => {
      const target = prev.users.find((u) => u.id === id);
      return {
        ...prev,
        users: prev.users.filter((u) => u.id !== id),
        activities: prependActivity(
          prev.activities,
          prev.currentUser?.name ?? 'Admin',
          'removed user',
          target?.name ?? id,
          'user'
        ),
      };
    });
    addToast('User removed', 'The user has been deleted from the workspace.', 'info');
  };

  const addToCart = (productId: string, selectedColor: string, quantity = 1) => {
    const product = state.products.find((p) => p.id === productId);
    if (!product) return;
    setState((prev) => {
      const existing = prev.cart.find(
        (item) => item.productId === productId && item.selectedColor === selectedColor
      );
      const nextCart = existing
        ? prev.cart.map((item) =>
            item.productId === productId && item.selectedColor === selectedColor
              ? { ...item, quantity: Math.min(item.quantity + quantity, product.stock) }
              : item
          )
        : [...prev.cart, { productId, selectedColor, quantity }];
      return { ...prev, cart: nextCart };
    });
    addToast('Added to cart', `${product.name} (${selectedColor})`, 'success');
  };

  const updateCartQuantity = (productId: string, selectedColor: string, quantity: number) => {
    setState((prev) => {
      if (quantity <= 0) {
        return {
          ...prev,
          cart: prev.cart.filter(
            (i) => !(i.productId === productId && i.selectedColor === selectedColor)
          ),
        };
      }
      return {
        ...prev,
        cart: prev.cart.map((i) =>
          i.productId === productId && i.selectedColor === selectedColor
            ? { ...i, quantity }
            : i
        ),
      };
    });
  };

  const removeFromCart = (productId: string, selectedColor: string) => {
    setState((prev) => ({
      ...prev,
      cart: prev.cart.filter(
        (i) => !(i.productId === productId && i.selectedColor === selectedColor)
      ),
    }));
    addToast('Item removed', 'Removed from your shopping cart.', 'info');
  };

  const clearCart = () => {
    setState((prev) => ({ ...prev, cart: [], appliedPromo: null }));
    addToast('Cart cleared', 'All items have been removed from your cart.', 'info');
  };

  const applyPromoCode = (rawCode: string): { ok: boolean; message: string } => {
    const code = rawCode.trim().toUpperCase();
    const promo = PROMO_CODES[code];
    if (!promo) {
      return { ok: false, message: 'Invalid promo code. Try SAVE10, DUO10, or WELCOME20.' };
    }
    setState((prev) => ({ ...prev, appliedPromo: code }));
    addToast('Promo applied', `${code}: ${promo.label}`, 'success');
    return { ok: true, message: `Applied ${code} (${promo.label})` };
  };

  const removePromoCode = () => {
    setState((prev) => ({ ...prev, appliedPromo: null }));
  };

  const placeOrder = async (
    shippingName: string,
    shippingAddress: string,
    paymentMethod: string
  ): Promise<OrderRecord> => {
    await new Promise((r) => setTimeout(r, 450));
    const subtotal = state.cart.reduce((sum, item) => {
      const p = state.products.find((prod) => prod.id === item.productId);
      return sum + (p ? p.price * item.quantity : 0);
    }, 0);
    const promo = state.appliedPromo ? PROMO_CODES[state.appliedPromo] : null;
    const discount = promo
      ? promo.type === 'percent'
        ? subtotal * (promo.value / 100)
        : Math.min(promo.value, subtotal)
      : 0;
    const tax = (subtotal - discount) * 0.08;
    const total = Number((subtotal - discount + tax).toFixed(2));
    const itemsCount = state.cart.reduce((sum, i) => sum + i.quantity, 0);

    const record: OrderRecord = {
      id: `ORD-${Math.floor(100000 + Math.random() * 899999)}`,
      date: new Date().toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      }),
      itemsCount,
      total,
      status: 'Confirmed',
      shippingName,
      shippingAddress,
      paymentMethod,
    };

    setState((prev) => ({
      ...prev,
      cart: [],
      appliedPromo: null,
      orders: [record, ...prev.orders],
      activities: prependActivity(
        prev.activities,
        shippingName || prev.currentUser?.name || 'Customer',
        'placed a new order for',
        `$${total.toFixed(2)} (${record.id})`,
        'order'
      ),
    }));
    addToast('Order confirmed', `Order ${record.id} has been placed successfully!`, 'success');
    return record;
  };

  const updateSettings = <K extends keyof AppSettings>(
    section: K,
    values: Partial<AppSettings[K]>
  ) => {
    setState((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        [section]: {
          ...prev.settings[section],
          ...values,
        },
      },
    }));
  };

  const toggleTheme = () => {
    setState((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        appearance: {
          ...prev.settings.appearance,
          theme: prev.settings.appearance.theme === 'light' ? 'dark' : 'light',
        },
      },
    }));
  };

  const resetDemoData = () => {
    localStorage.removeItem(STORAGE_KEY);
    setState({
      authUsers: DEFAULT_AUTH_USERS,
      currentUser: state.currentUser,
      users: SEED_USERS,
      products: SEED_PRODUCTS,
      cart: [
        { productId: 'PRD-101', quantity: 1, selectedColor: 'Midnight Blue' },
        { productId: 'PRD-102', quantity: 1, selectedColor: 'Graphite' },
      ],
      appliedPromo: null,
      orders: [],
      activities: SEED_ACTIVITIES,
      settings: DEFAULT_SETTINGS,
    });
    addToast('Workspace reset', 'All sample data has been restored to defaults.', 'info');
  };

  const cartCount = useMemo(
    () => state.cart.reduce((sum, item) => sum + item.quantity, 0),
    [state.cart]
  );

  return (
    <AppContext.Provider
      value={{
        currentUser: state.currentUser,
        users: state.users,
        products: state.products,
        cart: state.cart,
        cartCount,
        appliedPromo: state.appliedPromo,
        orders: state.orders,
        activities: state.activities,
        settings: state.settings,
        toasts,
        login,
        register,
        logout,
        addUser,
        updateUser,
        deleteUser,
        addToCart,
        updateCartQuantity,
        removeFromCart,
        clearCart,
        applyPromoCode,
        removePromoCode,
        placeOrder,
        updateSettings,
        toggleTheme,
        addToast,
        dismissToast,
        resetDemoData,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useApp must be used inside AppProvider');
  }
  return ctx;
}
