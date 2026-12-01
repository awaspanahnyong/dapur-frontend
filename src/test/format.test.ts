import { describe, expect, it } from 'vitest';
import {
  ADMIN_ORDER_TRANSITIONS,
  extractApiErrorMessage,
  formatRupiah,
} from '@/utils/format';

describe('formatRupiah', () => {
  it('formats integer amounts as IDR currency without decimals', () => {
    const formatted = formatRupiah(45000).replace(/\u00a0/g, ' ');
    expect(formatted).toBe('Rp 45.000');
  });

  it('formats zero properly', () => {
    const formatted = formatRupiah(0).replace(/\u00a0/g, ' ');
    expect(formatted).toBe('Rp 0');
  });
});

describe('ADMIN_ORDER_TRANSITIONS', () => {
  it('follows the backend allowed status flow', () => {
    expect(ADMIN_ORDER_TRANSITIONS.CONFIRMED).toEqual(['PREPARING', 'CANCELLED']);
    expect(ADMIN_ORDER_TRANSITIONS.PREPARING).toEqual(['ON_DELIVERY']);
    expect(ADMIN_ORDER_TRANSITIONS.ON_DELIVERY).toEqual(['COMPLETED']);
    expect(ADMIN_ORDER_TRANSITIONS.COMPLETED).toEqual([]);
    expect(ADMIN_ORDER_TRANSITIONS.CANCELLED).toEqual([]);
  });
});

describe('extractApiErrorMessage', () => {
  it('returns field error messages when present', () => {
    const err = {
      response: {
        data: {
          success: false,
          message: 'Validasi gagal',
          errors: [{ field: 'email', message: 'Email sudah terdaftar' }],
        },
      },
    };
    expect(extractApiErrorMessage(err)).toBe('Email sudah terdaftar');
  });

  it('falls back to top-level message', () => {
    const err = {
      response: {
        data: {
          success: false,
          message: 'Stok produk tidak mencukupi',
        },
      },
    };
    expect(extractApiErrorMessage(err)).toBe('Stok produk tidak mencukupi');
  });
});
