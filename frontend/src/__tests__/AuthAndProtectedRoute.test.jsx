import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import Login from '../pages/Login';
import ProtectedRoute from '../components/ProtectedRoute';
import { AuthProvider } from '../context/AuthContext';
import { expectNoA11yViolations } from '../test/setup';
import * as api from '../api';

vi.mock('../api', async () => {
  const actual = await vi.importActual('../api');
  return {
    ...actual,
    sendPhoneOtp: vi.fn(),
    verifyPhoneOtp: vi.fn(),
    fetchCurrentUser: vi.fn()
  };
});

describe('Auth & ProtectedRoute', () => {
  beforeEach(() => {
    api.sendPhoneOtp.mockResolvedValue({ success: true, message: 'OTP verification code sent successfully to your phone!' });
    api.verifyPhoneOtp.mockResolvedValue({
      success: true,
      token: 'jwt_test_token',
      user: { id: 'usr_1', phoneNumber: '9876543210', name: 'SFit Shopper', role: 'USER' }
    });
  });

  it('redirects unauthenticated users from protected routes to login and authenticates via OTP', async () => {
    const user = userEvent.setup();

    const { container } = render(
      <MemoryRouter initialEntries={['/checkout']}>
        <AuthProvider>
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route
              path="/checkout"
              element={
                <ProtectedRoute>
                  <div>Secret Checkout Content</div>
                </ProtectedRoute>
              }
            />
          </Routes>
        </AuthProvider>
      </MemoryRouter>
    );

    expect(await screen.findByRole('heading', { name: /Sign In to Checkout/i })).toBeInTheDocument();
    expect(screen.queryByText('Secret Checkout Content')).not.toBeInTheDocument();

    await expectNoA11yViolations(container);

    const phoneInput = screen.getByLabelText(/Mobile Number/i);
    await user.type(phoneInput, '9876543210');
    await user.click(screen.getByRole('button', { name: /Send Verification OTP/i }));

    const otpInput = await screen.findByLabelText(/4-Digit OTP Code/i);
    await user.type(otpInput, '1234');
    await user.click(screen.getByRole('button', { name: /Verify & Continue/i }));

    expect(await screen.findByText('Secret Checkout Content')).toBeInTheDocument();
    expect(window.localStorage.getItem('sfit_auth_token')).toBe('jwt_test_token');
  });
});
