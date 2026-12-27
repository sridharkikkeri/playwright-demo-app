export type UserRole = 'Admin' | 'Manager' | 'Analyst' | 'Member';
export type UserStatus = 'Active' | 'Invited' | 'Suspended';

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  password: string;
  role: UserRole;
  department: string;
  country: string;
  accountType: 'Personal' | 'Business' | 'Enterprise';
  avatarUrl?: string;
}

export interface ManagedUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  department: string;
  status: UserStatus;
  joinedDate: string;
  lastActive: string;
}

export interface Product {
  id: string;
  name: string;
  category: 'Audio' | 'Wearables' | 'Accessories' | 'Workstation' | 'Apparel';
  price: number;
  originalPrice?: number;
  rating: number;
  reviewsCount: number;
  stock: number;
  badge?: 'Best Seller' | 'New' | 'Sale' | 'Limited';
  description: string;
  colors: string[];
  accentBg: string;
  iconName: 'headphones' | 'watch' | 'pen' | 'laptop' | 'keyboard' | 'speaker' | 'camera' | 'backpack' | 'shirt' | 'monitor' | 'mouse' | 'lamp';
}

export interface CartItem {
  productId: string;
  quantity: number;
  selectedColor: string;
}

export interface OrderRecord {
  id: string;
  date: string;
  itemsCount: number;
  total: number;
  status: 'Confirmed' | 'Processing' | 'Shipped';
  shippingName: string;
  shippingAddress: string;
  paymentMethod: string;
}

export interface ActivityItem {
  id: string;
  actor: string;
  action: string;
  target: string;
  timestamp: string;
  type: 'order' | 'user' | 'system' | 'product';
}

export interface AppSettings {
  profile: {
    displayName: string;
    email: string;
    jobTitle: string;
    bio: string;
    language: string;
    timezone: string;
    currency: string;
    avatarDataUrl?: string;
  };
  notifications: {
    emailAlerts: boolean;
    orderUpdates: boolean;
    weeklyDigest: boolean;
    securityAlerts: boolean;
    marketingEmails: boolean;
    desktopPush: boolean;
  };
  appearance: {
    theme: 'light' | 'dark';
    compactSidebar: boolean;
    animationsEnabled: boolean;
    density: 'comfortable' | 'compact';
  };
  security: {
    twoFactorEnabled: boolean;
    sessionTimeout: string;
    loginAlerts: boolean;
  };
}

export interface ToastMessage {
  id: string;
  title: string;
  description?: string;
  variant: 'success' | 'error' | 'info';
}
