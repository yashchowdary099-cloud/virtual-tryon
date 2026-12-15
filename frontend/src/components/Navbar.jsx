import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Sparkles, ShoppingBag, Shirt, Layers, Package, LogIn, LogOut } from 'lucide-react';
import { useTryOn } from '../context/TryOnContext';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const location = useLocation();
  const { cart } = useTryOn();
  const { isAuthenticated, user, signOut } = useAuth();
  const totalCartItems = cart.reduce((sum, item) => sum + item.quantity, 0);

  const isCatalog = location.pathname === '/';
  const isStudio =
    location.pathname.startsWith('/capture') ||
    location.pathname.startsWith('/fitting') ||
    location.pathname.startsWith('/result');
  const isOrders = location.pathname.startsWith('/orders');

  return (
    <header className="sticky top-0 z-50 border-b border-[#E8E2D5] bg-[#FAF8F5]/95 backdrop-blur-md transition-all">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-3">
        {/* Brand Logo: SFit – AI Virtual Try-On for Clothes */}
        <Link to="/" className="flex items-center gap-3 group">
          <div className="w-10 h-10 rounded-full bg-[#1A1817] flex items-center justify-center shadow-md group-hover:scale-105 transition-transform duration-300">
            <Sparkles className="w-5 h-5 text-[#C59B27]" aria-hidden="true" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-serif text-2xl sm:text-3xl font-bold tracking-tight text-[#1A1817]">
                SFit
              </span>
              <span className="text-[9px] font-black tracking-widest uppercase bg-[#F4EFE6] text-[#6E5228] px-2 py-0.5 rounded-full border border-[#E8E2D5]">
                AI FASHION
              </span>
            </div>
            <p className="text-[9px] text-[#6E675F] font-medium tracking-widest uppercase hidden sm:block">
              AI Virtual Try-On for Clothes
            </p>
          </div>
        </Link>

        {/* Primary Navigation Links */}
        <nav
          aria-label="Main navigation"
          className="hidden md:flex items-center gap-2 bg-[#F4EFE6] p-1.5 rounded-full border border-[#E8E2D5]"
        >
          <Link
            to="/"
            aria-current={isCatalog ? 'page' : undefined}
            className={`flex items-center gap-2 px-5 py-2 rounded-full text-xs font-bold transition-all duration-200 ${
              isCatalog
                ? 'bg-[#1A1817] text-white shadow-md'
                : 'text-[#57524A] hover:text-[#1A1817] hover:bg-white/60'
            }`}
          >
            <Shirt className="w-3.5 h-3.5" aria-hidden="true" /> Garment Catalog
          </Link>

          <Link
            to="/capture"
            aria-current={isStudio ? 'page' : undefined}
            className={`flex items-center gap-2 px-5 py-2 rounded-full text-xs font-bold transition-all duration-200 ${
              isStudio
                ? 'bg-[#1A1817] text-white shadow-md'
                : 'text-[#57524A] hover:text-[#1A1817] hover:bg-white/60'
            }`}
          >
            <Layers className="w-3.5 h-3.5" aria-hidden="true" /> Try-On Studio
          </Link>

          {isAuthenticated && (
            <Link
              to="/orders"
              aria-current={isOrders ? 'page' : undefined}
              className={`flex items-center gap-2 px-5 py-2 rounded-full text-xs font-bold transition-all duration-200 ${
                isOrders
                  ? 'bg-[#1A1817] text-white shadow-md'
                  : 'text-[#57524A] hover:text-[#1A1817] hover:bg-white/60'
              }`}
            >
              <Package className="w-3.5 h-3.5" aria-hidden="true" /> Orders
            </Link>
          )}
        </nav>

        {/* Auth & Bag Actions */}
        <div className="flex items-center gap-2.5">
          {isAuthenticated ? (
            <button
              type="button"
              onClick={signOut}
              aria-label={`Sign out (${user?.phoneNumber || 'account'})`}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#FAF7F2] hover:bg-[#F4EFE6] border border-[#E8E2D5] text-xs font-bold text-[#1A1817] transition-all"
            >
              <LogOut className="w-3.5 h-3.5 text-[#6E5228]" aria-hidden="true" />
              <span className="hidden sm:inline">Sign Out</span>
            </button>
          ) : (
            <Link
              to="/login"
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#FAF7F2] hover:bg-[#F4EFE6] border border-[#E8E2D5] text-xs font-bold text-[#1A1817] transition-all"
            >
              <LogIn className="w-3.5 h-3.5 text-[#6E5228]" aria-hidden="true" />
              <span>Sign In</span>
            </Link>
          )}

          <Link
            to="/checkout"
            className="relative flex items-center gap-2 px-4 py-2.5 rounded-full bg-white border border-[#E8E2D5] text-[#1A1817] hover:border-[#1A1817] transition-all duration-200 shadow-sm"
          >
            <ShoppingBag className="w-4 h-4 text-[#6E5228]" aria-hidden="true" />
            <span className="text-xs font-bold hidden sm:inline">Bag</span>
            <span className="sr-only sm:hidden">Bag</span>
            {totalCartItems > 0 && (
              <span className="flex items-center justify-center bg-[#1A1817] text-white text-[11px] font-bold w-5 h-5 rounded-full shadow-sm">
                {totalCartItems}
                <span className="sr-only"> {totalCartItems === 1 ? 'item' : 'items'}</span>
              </span>
            )}
          </Link>
        </div>
      </div>

      {/* Mobile Navigation Bar */}
      <nav
        aria-label="Mobile navigation"
        className="flex md:hidden items-center justify-around border-t border-[#E8E2D5] bg-[#FAF7F2] px-2 py-1.5 text-[11px] font-bold"
      >
        <Link to="/" aria-current={isCatalog ? 'page' : undefined} className="px-3 py-1.5 rounded-full text-[#1A1817]">
          Catalog
        </Link>
        <Link to="/capture" aria-current={isStudio ? 'page' : undefined} className="px-3 py-1.5 rounded-full text-[#1A1817]">
          Studio
        </Link>
        <Link to="/orders" aria-current={isOrders ? 'page' : undefined} className="px-3 py-1.5 rounded-full text-[#1A1817]">
          Orders
        </Link>
      </nav>
    </header>
  );
}
