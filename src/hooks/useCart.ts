import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { cartApi } from '@/api/endpoints';
import { useAuthStore } from '@/store/authStore';
import { useUiStore } from '@/store/uiStore';
import { extractApiErrorMessage } from '@/utils/format';

export const CART_QUERY_KEY = ['cart'] as const;

export function useCartQuery() {
  const accessToken = useAuthStore((s) => s.accessToken);
  const user = useAuthStore((s) => s.user);
  const isCustomer = Boolean(accessToken && user?.role === 'CUSTOMER');

  return useQuery({
    queryKey: CART_QUERY_KEY,
    queryFn: cartApi.getCart,
    enabled: isCustomer,
    staleTime: 30_000,
  });
}

export function useAddToCart() {
  const queryClient = useQueryClient();
  const addToast = useUiStore((s) => s.addToast);

  return useMutation({
    mutationFn: cartApi.addItem,
    onSuccess: (updatedCart) => {
      queryClient.setQueryData(CART_QUERY_KEY, updatedCart);
      addToast('Menu ditambahkan ke keranjang.', 'success');
    },
    onError: (err) => {
      addToast(extractApiErrorMessage(err, 'Gagal menambahkan menu ke keranjang.'), 'error');
    },
  });
}

export function useUpdateCartItem() {
  const queryClient = useQueryClient();
  const addToast = useUiStore((s) => s.addToast);

  return useMutation({
    mutationFn: ({ cartItemId, quantity }: { cartItemId: string; quantity: number }) =>
      cartApi.updateItem(cartItemId, { quantity }),
    onSuccess: (updatedCart) => {
      queryClient.setQueryData(CART_QUERY_KEY, updatedCart);
    },
    onError: (err) => {
      addToast(extractApiErrorMessage(err, 'Gagal memperbarui jumlah item.'), 'error');
    },
  });
}

export function useRemoveCartItem() {
  const queryClient = useQueryClient();
  const addToast = useUiStore((s) => s.addToast);

  return useMutation({
    mutationFn: (cartItemId: string) => cartApi.removeItem(cartItemId),
    onSuccess: (updatedCart) => {
      queryClient.setQueryData(CART_QUERY_KEY, updatedCart);
      addToast('Menu dihapus dari keranjang.', 'info');
    },
    onError: (err) => {
      addToast(extractApiErrorMessage(err, 'Gagal menghapus item dari keranjang.'), 'error');
    },
  });
}

export function useClearCart() {
  const queryClient = useQueryClient();
  const addToast = useUiStore((s) => s.addToast);

  return useMutation({
    mutationFn: cartApi.clearCart,
    onSuccess: () => {
      queryClient.setQueryData(CART_QUERY_KEY, { items: [], totalItems: 0, subtotal: 0 });
      addToast('Keranjang berhasil dikosongkan.', 'info');
    },
    onError: (err) => {
      addToast(extractApiErrorMessage(err, 'Gagal mengosongkan keranjang.'), 'error');
    },
  });
}
