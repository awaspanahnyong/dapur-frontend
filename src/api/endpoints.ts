import { apiClient } from '@/api/client';
import type {
  Address,
  AddressRequest,
  AdminCategoryRequest,
  AdminOrderListParams,
  AdminProductRequest,
  AuthResponse,
  Cart,
  CartItemRequest,
  Category,
  CheckoutRequest,
  CheckoutSummary,
  CreateOrderResponse,
  DashboardSummary,
  LoginRequest,
  Order,
  OrderListParams,
  OrderStatus,
  PaginatedResponse,
  Payment,
  Product,
  ProductListParams,
  RegisterRequest,
  SimulatePaymentResponse,
  SuccessMessage,
  UpdateCartItemRequest,
  UpdateProfileRequest,
  User,
} from '@/types/api';

export const authApi = {
  register: async (payload: RegisterRequest) => {
    const { data } = await apiClient.post<AuthResponse>('/auth/register', payload);
    return data;
  },
  login: async (payload: LoginRequest) => {
    const { data } = await apiClient.post<AuthResponse>('/auth/login', payload);
    return data;
  },
  logout: async () => {
    const { data } = await apiClient.post<SuccessMessage>('/auth/logout');
    return data;
  },
  refresh: async (refreshToken: string) => {
    const { data } = await apiClient.post<AuthResponse>('/auth/refresh', { refreshToken });
    return data;
  },
};

export const profileApi = {
  getMe: async () => {
    const { data } = await apiClient.get<User>('/users/me');
    return data;
  },
  updateMe: async (payload: UpdateProfileRequest) => {
    const { data } = await apiClient.patch<User>('/users/me', payload);
    return data;
  },
};

export const catalogApi = {
  listCategories: async () => {
    const { data } = await apiClient.get<Category[]>('/categories');
    return data;
  },
  listProducts: async (params?: ProductListParams) => {
    const { data } = await apiClient.get<PaginatedResponse<Product>>('/products', { params });
    return data;
  },
  getProduct: async (productId: string) => {
    const { data } = await apiClient.get<Product>(`/products/${productId}`);
    return data;
  },
};

export const cartApi = {
  getCart: async () => {
    const { data } = await apiClient.get<Cart>('/cart');
    return data;
  },
  addItem: async (payload: CartItemRequest) => {
    const { data } = await apiClient.post<Cart>('/cart', payload);
    return data;
  },
  updateItem: async (cartItemId: string, payload: UpdateCartItemRequest) => {
    const { data } = await apiClient.patch<Cart>(`/cart/items/${cartItemId}`, payload);
    return data;
  },
  removeItem: async (cartItemId: string) => {
    const { data } = await apiClient.delete<Cart>(`/cart/items/${cartItemId}`);
    return data;
  },
  clearCart: async () => {
    const { data } = await apiClient.delete<SuccessMessage>('/cart');
    return data;
  },
};

export const addressApi = {
  list: async () => {
    const { data } = await apiClient.get<Address[]>('/addresses');
    return data;
  },
  create: async (payload: AddressRequest) => {
    const { data } = await apiClient.post<Address>('/addresses', payload);
    return data;
  },
  get: async (addressId: string) => {
    const { data } = await apiClient.get<Address>(`/addresses/${addressId}`);
    return data;
  },
  update: async (addressId: string, payload: Partial<AddressRequest>) => {
    const { data } = await apiClient.patch<Address>(`/addresses/${addressId}`, payload);
    return data;
  },
  remove: async (addressId: string) => {
    const { data } = await apiClient.delete<SuccessMessage>(`/addresses/${addressId}`);
    return data;
  },
  setDefault: async (addressId: string) => {
    const { data } = await apiClient.patch<Address>(`/addresses/${addressId}/default`);
    return data;
  },
};

export const checkoutApi = {
  getSummary: async (addressId: string) => {
    const { data } = await apiClient.post<CheckoutSummary>('/checkout/summary', { addressId });
    return data;
  },
  createOrder: async (payload: CheckoutRequest) => {
    const { data } = await apiClient.post<CreateOrderResponse>('/checkout', payload);
    return data;
  },
};

export const paymentApi = {
  getPayment: async (paymentId: string) => {
    const { data } = await apiClient.get<Payment>(`/payments/${paymentId}`);
    return data;
  },
  simulateQris: async (paymentId: string) => {
    const { data } = await apiClient.post<SimulatePaymentResponse>(`/payments/${paymentId}/simulate`);
    return data;
  },
};

export const orderApi = {
  listMyOrders: async (params?: OrderListParams) => {
    const { data } = await apiClient.get<PaginatedResponse<Order>>('/orders', { params });
    return data;
  },
  getMyOrder: async (orderId: string) => {
    const { data } = await apiClient.get<Order>(`/orders/${orderId}`);
    return data;
  },
  cancelMyOrder: async (orderId: string) => {
    const { data } = await apiClient.post<Order>(`/orders/${orderId}/cancel`);
    return data;
  },
};

export const adminApi = {
  getDashboard: async () => {
    const { data } = await apiClient.get<DashboardSummary>('/admin/dashboard');
    return data;
  },
  listCategories: async () => {
    const { data } = await apiClient.get<Category[]>('/admin/categories');
    return data;
  },
  createCategory: async (payload: AdminCategoryRequest) => {
    const { data } = await apiClient.post<Category>('/admin/categories', payload);
    return data;
  },
  updateCategory: async (categoryId: string, payload: Partial<AdminCategoryRequest>) => {
    const { data } = await apiClient.patch<Category>(`/admin/categories/${categoryId}`, payload);
    return data;
  },
  deleteCategory: async (categoryId: string) => {
    const { data } = await apiClient.delete<SuccessMessage>(`/admin/categories/${categoryId}`);
    return data;
  },
  listProducts: async (params?: ProductListParams) => {
    const { data } = await apiClient.get<PaginatedResponse<Product>>('/admin/products', { params });
    return data;
  },
  getProduct: async (productId: string) => {
    const { data } = await apiClient.get<Product>(`/admin/products/${productId}`);
    return data;
  },
  createProduct: async (payload: AdminProductRequest) => {
    const { data } = await apiClient.post<Product>('/admin/products', payload);
    return data;
  },
  updateProduct: async (productId: string, payload: Partial<AdminProductRequest>) => {
    const { data } = await apiClient.patch<Product>(`/admin/products/${productId}`, payload);
    return data;
  },
  deleteProduct: async (productId: string) => {
    const { data } = await apiClient.delete<SuccessMessage>(`/admin/products/${productId}`);
    return data;
  },
  listOrders: async (params?: AdminOrderListParams) => {
    const { data } = await apiClient.get<PaginatedResponse<Order>>('/admin/orders', { params });
    return data;
  },
  getOrder: async (orderId: string) => {
    const { data } = await apiClient.get<Order>(`/admin/orders/${orderId}`);
    return data;
  },
  updateOrderStatus: async (orderId: string, status: OrderStatus) => {
    const { data } = await apiClient.patch<Order>(`/admin/orders/${orderId}/status`, { status });
    return data;
  },
};
