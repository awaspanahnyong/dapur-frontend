import { describe, expect, it, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { PaymentPage } from '@/pages/PaymentPage';
import { orderApi, paymentApi } from '@/api/endpoints';
import type { Order, Payment } from '@/types/api';

const baseOrder: Order = {
  id: 'order-1',
  orderNumber: 'DW-2026-0001',
  status: 'PENDING',
  paymentStatus: 'UNPAID',
  paymentMethod: 'QRIS',
  items: [
    {
      id: 'oi-1',
      productId: 'prod-1',
      productName: 'Sop Konro',
      price: 55000,
      quantity: 2,
      subtotal: 110000,
    },
  ],
  subtotal: 110000,
  deliveryFee: 10000,
  total: 120000,
  createdAt: '2026-12-01T10:00:00Z',
  payment: {
    id: 'pay-1',
    method: 'QRIS',
    status: 'UNPAID',
    amount: 120000,
    qrCodeData: 'DUMMY|ORDER=DW-2026-0001|PAYMENT=pay-1|AMOUNT=120000',
  },
};

function renderPaymentRoute(order: Order) {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return render(
    <QueryClientProvider client={client}>
      <MemoryRouter initialEntries={[{ pathname: `/payment/${order.id}`, state: { order, payment: order.payment } }]}>
        <Routes>
          <Route path="/payment/:orderId" element={<PaymentPage />} />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>
  );
}

describe('PaymentPage', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('renders QRIS simulation notice and updates status from backend response', async () => {
    vi.spyOn(orderApi, 'getMyOrder').mockResolvedValue(baseOrder);
    vi.spyOn(paymentApi, 'getPayment').mockResolvedValue(baseOrder.payment!);

    const paidPayment: Payment = {
      ...baseOrder.payment!,
      status: 'PAID',
      paidAt: '2026-12-01T10:05:00Z',
    };
    const confirmedOrder: Order = {
      ...baseOrder,
      status: 'CONFIRMED',
      paymentStatus: 'PAID',
      payment: paidPayment,
    };

    const simulateSpy = vi.spyOn(paymentApi, 'simulateQris').mockResolvedValue({
      success: true,
      message: 'Pembayaran simulasi berhasil',
      data: { payment: paidPayment, order: confirmedOrder },
    });

    renderPaymentRoute(baseOrder);

    expect(screen.getByText(/Pembayaran QRIS Simulasi/i)).toBeInTheDocument();
    const payButton = screen.getByRole('button', { name: /Saya Sudah Bayar/i });

    const user = userEvent.setup();
    await user.click(payButton);

    await waitFor(
      () => {
        expect(simulateSpy).toHaveBeenCalledWith('pay-1');
        expect(screen.getByText(/Pembayaran Berhasil Dikonfirmasi/i)).toBeInTheDocument();
      },
      { timeout: 3000 }
    );
  });

  it('renders COD instruction when paymentMethod is CASH', () => {
    const codOrder: Order = {
      ...baseOrder,
      status: 'CONFIRMED',
      paymentMethod: 'CASH',
      payment: {
        id: 'pay-2',
        method: 'CASH',
        status: 'UNPAID',
        amount: 120000,
      },
    };

    vi.spyOn(orderApi, 'getMyOrder').mockResolvedValue(codOrder);
    vi.spyOn(paymentApi, 'getPayment').mockResolvedValue(codOrder.payment!);

    renderPaymentRoute(codOrder);

    expect(screen.getByText(/Pembayaran Tunai saat Pesanan Diterima \(COD\)/i)).toBeInTheDocument();
  });
});
