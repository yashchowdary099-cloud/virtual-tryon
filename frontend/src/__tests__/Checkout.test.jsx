import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import Checkout from '../pages/Checkout';
import { TryOnProvider, useTryOn } from '../context/TryOnContext';
import { AuthProvider } from '../context/AuthContext';
import { expectNoA11yViolations } from '../test/setup';
import * as api from '../api';

vi.mock('../api', async () => {
  const actual = await vi.importActual('../api');
  return {
    ...actual,
    fetchCurrentUser: vi.fn(),
    processCheckout: vi.fn()
  };
});

function SeedCartItem() {
  const { addToCart, cart } = useTryOn();
  React.useEffect(() => {
    if (cart.length === 0) {
      addToCart(
        {
          id: 'myntra_men_1',
          name: 'HIGHLANDER Navy Shirt',
          price: 599,
          image: 'https://pngimg.com/uploads/dress_shirt/dress_shirt_PNG8117.png'
        },
        'L'
      );
    }
  }, [addToCart, cart.length]);
  return null;
}

describe('Checkout Page', () => {
  beforeEach(() => {
    window.localStorage.setItem('sfit_auth_token', 'jwt_123');
    window.localStorage.setItem(
      'sfit_auth_user',
      JSON.stringify({ id: 'usr_1', phoneNumber: '9876543210', name: 'Yash C', role: 'USER' })
    );
    api.fetchCurrentUser.mockResolvedValue({
      id: 'usr_1',
      phoneNumber: '9876543210',
      name: 'Yash C',
      role: 'USER'
    });
  });

  it('shows accessible error on failure instead of faking confirmation, then confirms real order', async () => {
    const user = userEvent.setup();
    api.processCheckout
      .mockRejectedValueOnce(new Error('Payment gateway error'))
      .mockResolvedValueOnce({
        success: true,
        orderId: 'SF-IND-555111',
        status: 'CONFIRMED',
        paymentDetails: { method: 'UPI' },
        invoice: { grandTotal: 806 },
        deliveryEstimate: 'Thu, Dec 18, 2026'
      });

    const { container } = render(
      <MemoryRouter>
        <AuthProvider>
          <TryOnProvider>
            <SeedCartItem />
            <Checkout />
          </TryOnProvider>
        </AuthProvider>
      </MemoryRouter>
    );

    expect(await screen.findByText('HIGHLANDER Navy Shirt')).toBeInTheDocument();
    expect(screen.getByText('₹806')).toBeInTheDocument();
    await expectNoA11yViolations(container);

    // First attempt fails -> alert shown, modal does NOT open
    await user.click(screen.getByRole('button', { name: /Pay ₹806 & Place Order/i }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Payment gateway error');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

    // Second attempt succeeds -> accessible dialog opens
    await user.click(screen.getByRole('button', { name: /Pay ₹806 & Place Order/i }));
    const dialog = await screen.findByRole('dialog');
    expect(dialog).toHaveAttribute('aria-modal', 'true');
    expect(screen.getByText('SF-IND-555111')).toBeInTheDocument();
  });
});
