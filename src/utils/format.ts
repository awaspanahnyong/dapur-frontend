import type { AxiosError } from 'axios';
import type { ApiErrorResponse, OrderStatus, PaymentMethod, PaymentStatus } from '@/types/api';

export function formatRupiah(amount: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatDateTime(isoString?: string | null): string {
  if (!isoString) return '-';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '-';
  return new Intl.DateTimeFormat('id-ID', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(date);
}

export function extractApiErrorMessage(error: unknown, fallback = 'Terjadi kesalahan. Silakan coba lagi.'): string {
  const axiosErr = error as AxiosError<ApiErrorResponse> | undefined;
  const data = axiosErr?.response?.data;
  if (data) {
    if (Array.isArray(data.errors) && data.errors.length > 0) {
      return data.errors.map((e) => e.message).join(', ');
    }
    if (typeof data.message === 'string' && data.message.trim().length > 0) {
      return data.message;
    }
  }
  if (error instanceof Error && error.message) {
    return error.message;
  }
  return fallback;
}

export const ORDER_STATUS_META: Record<
  OrderStatus,
  { label: string; className: string }
> = {
  PENDING: {
    label: 'Menunggu',
    className: 'bg-amber-100 text-amber-900 border-amber-300',
  },
  CONFIRMED: {
    label: 'Dikonfirmasi',
    className: 'bg-sky-100 text-sky-900 border-sky-300',
  },
  PREPARING: {
    label: 'Sedang Dimasak',
    className: 'bg-orange-100 text-orange-900 border-orange-300',
  },
  ON_DELIVERY: {
    label: 'Dalam Pengantaran',
    className: 'bg-indigo-100 text-indigo-900 border-indigo-300',
  },
  COMPLETED: {
    label: 'Selesai',
    className: 'bg-emerald-100 text-emerald-900 border-emerald-300',
  },
  CANCELLED: {
    label: 'Dibatalkan',
    className: 'bg-rose-100 text-rose-900 border-rose-300',
  },
};

export const PAYMENT_STATUS_META: Record<
  PaymentStatus,
  { label: string; className: string }
> = {
  UNPAID: {
    label: 'Belum Dibayar',
    className: 'bg-amber-100 text-amber-900 border-amber-300',
  },
  PAID: {
    label: 'Sudah Dibayar',
    className: 'bg-emerald-100 text-emerald-900 border-emerald-300',
  },
  FAILED: {
    label: 'Gagal',
    className: 'bg-rose-100 text-rose-900 border-rose-300',
  },
};

export const PAYMENT_METHOD_LABEL: Record<PaymentMethod, string> = {
  QRIS: 'QRIS (Simulasi)',
  CASH: 'Bayar di Tempat (COD)',
};

export const ADMIN_ORDER_TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
  PENDING: ['CONFIRMED', 'CANCELLED'],
  CONFIRMED: ['PREPARING', 'CANCELLED'],
  PREPARING: ['ON_DELIVERY'],
  ON_DELIVERY: ['COMPLETED'],
  COMPLETED: [],
  CANCELLED: [],
};

export const FALLBACK_FOOD_IMAGE =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='640' height='480' viewBox='0 0 640 480'%3E%3Crect width='640' height='480' fill='%23F8F5E9'/%3E%3Ccircle cx='320' cy='220' r='92' fill='%23EEECDD' stroke='%23DCD3BF' stroke-width='4'/%3E%3Cpath d='M260 225c0 33 27 60 60 60s60-27 60-60H260z' fill='%23A65A32' opacity='0.85'/%3E%3Crect x='246' y='215' width='148' height='10' rx='5' fill='%2339251F'/%3E%3Ctext x='320' y='360' text-anchor='middle' font-family='Georgia, serif' font-size='22' fill='%2376503D'%3EDapur Wulany%3C/text%3E%3C/svg%3E";
