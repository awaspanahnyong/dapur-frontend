export type UserRole = 'CUSTOMER' | 'ADMIN';

export type PaymentMethod = 'QRIS' | 'CASH';

export type PaymentStatus = 'UNPAID' | 'PAID' | 'FAILED';

export type OrderStatus =
  | 'PENDING'
  | 'CONFIRMED'
  | 'PREPARING'
  | 'ON_DELIVERY'
  | 'COMPLETED'
  | 'CANCELLED';

export type ProductSort = 'newest' | 'oldest' | 'price_asc' | 'price_desc';

export interface FieldError {
  field: string;
  message: string;
}

export interface ApiErrorResponse {
  success: false;
  message: string;
  code?: string;
  errors?: FieldError[];
}

export interface SuccessMessage {
  success: true;
  message: string;
}

export interface Pagination {
  page: number;
  limit: number;
  totalItems: number;
  totalPages: number;
}

export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: UserRole;
  createdAt: string;
}

export interface AuthResponse {
  success: boolean;
  message: string;
  data: {
    user: User;
    accessToken: string;
    refreshToken?: string;
  };
}

export interface RegisterRequest {
  name: string;
  email: string;
  phone: string;
  password: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface UpdateProfileRequest {
  name?: string;
  phone?: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description?: string | null;
  imageUrl?: string | null;
  isActive: boolean;
}

export interface AdminCategoryRequest {
  name: string;
  description?: string;
  imageUrl?: string;
  isActive?: boolean;
}

export interface Product {
  id: string;
  categoryId: string;
  category?: Category;
  name: string;
  slug?: string;
  description?: string | null;
  price: number;
  imageUrl?: string | null;
  stock: number;
  isAvailable: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface AdminProductRequest {
  categoryId: string;
  name: string;
  description?: string;
  price: number;
  imageUrl?: string;
  stock?: number;
  isAvailable?: boolean;
}

export interface ProductListParams {
  page?: number;
  limit?: number;
  search?: string;
  sort?: ProductSort;
  categoryId?: string;
  availableOnly?: boolean;
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: Pagination;
}

export interface CartItem {
  id: string;
  productId: string;
  quantity: number;
  product: Product;
  subtotal: number;
}

export interface Cart {
  items: CartItem[];
  totalItems: number;
  subtotal: number;
}

export interface CartItemRequest {
  productId: string;
  quantity: number;
}

export interface UpdateCartItemRequest {
  quantity: number;
}

export interface Address {
  id: string;
  label?: string | null;
  recipientName: string;
  phone: string;
  addressLine: string;
  district?: string | null;
  city: string;
  province?: string | null;
  postalCode?: string | null;
  notes?: string | null;
  isDefault: boolean;
}

export interface AddressRequest {
  label?: string;
  recipientName: string;
  phone: string;
  addressLine: string;
  district?: string;
  city: string;
  province?: string;
  postalCode?: string;
  notes?: string;
  isDefault?: boolean;
}

export interface CheckoutSummary {
  items: CartItem[];
  subtotal: number;
  deliveryFee: number;
  total: number;
}

export interface CheckoutRequest {
  addressId: string;
  paymentMethod: PaymentMethod;
  customerNote?: string;
}

export interface Payment {
  id: string;
  method: PaymentMethod;
  status: PaymentStatus;
  amount: number;
  paidAt?: string | null;
  qrCodeData?: string | null;
  qrCodeImageUrl?: string | null;
  expiresAt?: string | null;
}

export interface OrderItem {
  id: string;
  productId: string;
  productName: string;
  price: number;
  quantity: number;
  subtotal: number;
  imageUrl?: string | null;
}

export interface Order {
  id: string;
  orderNumber: string;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  paymentMethod: PaymentMethod;
  items: OrderItem[];
  address?: Address;
  recipientName?: string;
  recipientPhone?: string;
  deliveryAddress?: string;
  customerNote?: string | null;
  subtotal: number;
  deliveryFee: number;
  total: number;
  payment?: Payment;
  createdAt: string;
  updatedAt?: string;
}

export interface CreateOrderResponse {
  success: boolean;
  message: string;
  data: {
    order: Order;
    payment: Payment;
  };
}

export interface SimulatePaymentResponse {
  success: boolean;
  message: string;
  data: {
    payment?: Payment;
    order?: Order;
  };
}

export interface DashboardSummary {
  totalOrders: number;
  pendingOrders: number;
  completedOrders: number;
  totalRevenue: number;
  todayOrders?: number;
  todayRevenue?: number;
}

export interface OrderListParams {
  page?: number;
  limit?: number;
  status?: OrderStatus;
}

export interface AdminOrderListParams extends OrderListParams {
  paymentStatus?: PaymentStatus;
  search?: string;
}
