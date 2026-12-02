import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X, Search } from 'lucide-react';
import { cn } from '../../lib/utils';
import { SearchModal } from '../ui';

const navigation = [
  { name: 'Collections', href: '/collections' },
  { name: 'Fabrics', href: '/fabrics' },
  { name: 'Portfolio', href: '/portfolio' },
  { name: 'Journal', href: '/journal' },
  { name: 'About', href: '/about' },
  { name: 'Contact', href: '/contact' },
];

export function Header() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    setIsMobileMenuOpen(false);
  }, [location]);

  const isHome = location.pathname === '/';

  return (
    <>
      <header
        className={cn(
          'fixed top-0 left-0 right-0 z-50 transition-all duration-500',
          isScrolled || !isHome
            ? 'bg-white/95 backdrop-blur-md shadow-soft'
            : 'bg-transparent'
        )}
      >
        {/* Announcement Bar */}
        <div className={cn(
          "bg-neutral-900 text-white text-center py-2 text-xs tracking-widest uppercase transition-all duration-500",
          isScrolled ? "opacity-0 h-0 py-0 overflow-hidden" : "opacity-100"
        )}>
          Complimentary Shipping on Orders Over 200,000 NGN
        </div>

        <div className="container-custom">
          <nav className="flex items-center justify-between h-20">
            {/* Logo */}
            <Link
              to="/"
              className={cn(
                "font-display text-2xl font-semibold tracking-tight transition-colors",
                isScrolled || !isHome ? "text-neutral-900" : "text-neutral-900"
              )}
            >
              <span className="text-gradient">FRIPET</span>
              <span className="text-sm font-light tracking-[0.3em] ml-1">Fashion</span>
            </Link>

            {/* Desktop Navigation */}
            <div className="hidden lg:flex items-center gap-8">
              {navigation.map((item) => (
                <Link
                  key={item.name}
                  to={item.href}
                  className={cn(
                    "relative py-2 text-sm font-medium tracking-wide transition-colors",
                    "underline-animation",
                    isScrolled || !isHome ? "text-neutral-700 hover:text-neutral-900" : "text-neutral-700 hover:text-neutral-900",
                    location.pathname.startsWith(item.href) && "text-neutral-900"
                  )}
                >
                  {item.name}
                </Link>
              ))}
            </div>

            {/* Desktop Actions */}
            <div className="hidden lg:flex items-center gap-4">
              <button
                onClick={() => setIsSearchOpen(true)}
                className="p-2 text-neutral-600 hover:text-neutral-900 transition-colors"
              >
                <Search className="w-5 h-5" />
              </button>
              <Link
                to="/appointments"
                className="ml-4 px-5 py-2 bg-neutral-900 text-white text-sm font-medium tracking-wide rounded-sm hover:bg-neutral-800 transition-colors"
              >
                Book Consultation
              </Link>
            </div>

            {/* Mobile Menu Button */}
            <button
              className="lg:hidden p-2 text-neutral-900"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            >
              {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </nav>
        </div>
      </header>

      {/* Search Modal */}
      <SearchModal isOpen={isSearchOpen} onClose={() => setIsSearchOpen(false)} />

      {/* Mobile Menu */}
      <div
        className={cn(
          "fixed inset-0 z-40 lg:hidden transition-all duration-500",
          isMobileMenuOpen ? "visible" : "invisible"
        )}
      >
        {/* Backdrop */}
        <div
          className={cn(
            "absolute inset-0 bg-black/50 transition-opacity duration-500",
            isMobileMenuOpen ? "opacity-100" : "opacity-0"
          )}
          onClick={() => setIsMobileMenuOpen(false)}
        />

        {/* Menu Panel */}
        <div
          className={cn(
            "absolute top-0 right-0 h-full w-full max-w-sm bg-white",
            "transform transition-transform duration-500 ease-out",
            isMobileMenuOpen ? "translate-x-0" : "translate-x-full"
          )}
        >
          <div className="flex items-center justify-between p-6 border-b border-neutral-100">
            <span className="font-display text-xl font-semibold">FRIPET</span>
            <button onClick={() => setIsMobileMenuOpen(false)} className="p-2">
              <X className="w-6 h-6" />
            </button>
          </div>

          <nav className="p-6">
            <ul className="space-y-4">
              {navigation.map((item) => (
                <li key={item.name}>
                  <Link
                    to={item.href}
                    className={cn(
                      "block py-3 text-lg font-medium transition-colors",
                      location.pathname.startsWith(item.href)
                        ? "text-neutral-900"
                        : "text-neutral-600 hover:text-neutral-900"
                    )}
                  >
                    {item.name}
                  </Link>
                </li>
              ))}
            </ul>

            <div className="mt-8 pt-8 border-t border-neutral-100 space-y-3">
              <Link to="/appointments" className="btn-primary w-full justify-center">
                Book Consultation
              </Link>
              <Link to="/track-order" className="block py-2 text-sm text-neutral-600 hover:text-neutral-900 text-center">
                Track Your Order
              </Link>
              <Link to="/measurement-guide" className="block py-2 text-sm text-neutral-600 hover:text-neutral-900 text-center">
                Measurement Guide
              </Link>
            </div>

            <div className="mt-6 flex items-center gap-4">
              <button
                onClick={() => {
                  setIsMobileMenuOpen(false);
                  setIsSearchOpen(true);
                }}
                className="flex items-center gap-2 text-neutral-600 hover:text-neutral-900"
              >
                <Search className="w-5 h-5" />
                <span className="text-sm">Search</span>
              </button>
            </div>
          </nav>
        </div>
      </div>

      {/* Spacer */}
      <div className={cn(
        "transition-all duration-500",
        isHome ? "h-[112px]" : "h-[80px]"
      )} />
    </>
  );
}
