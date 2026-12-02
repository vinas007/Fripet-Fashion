import React from 'react';
import { Link } from 'react-router-dom';
import { Home, Search, Calendar, ArrowLeft } from 'lucide-react';
import { FadeIn } from '../components/ui/Animated';

export function NotFoundPage() {
  return (
    <div className="min-h-screen bg-white flex items-center justify-center px-6 py-20">
      <FadeIn>
        <div className="text-center max-w-md">
          <div className="relative mb-8">
            <h1 className="font-display text-[8rem] md:text-[10rem] font-semibold text-neutral-900 leading-none">
              404
            </h1>
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="w-32 h-32 rounded-full bg-gold-500/5 blur-2xl" />
            </div>
          </div>
          <p className="text-gold-700 text-sm tracking-[0.3em] uppercase mb-4">Page Not Found</p>
          <h2 className="font-display text-2xl font-semibold text-neutral-900 mb-4">
            This page seems to have been tailored away
          </h2>
          <p className="text-neutral-500 mb-8">
            The page you're looking for doesn't exist or has been moved. Let's get you back on track.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link
              to="/"
              className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-neutral-900 text-white rounded-sm font-medium hover:bg-neutral-800 transition-all"
            >
              <Home className="w-4 h-4" /> Return Home
            </Link>
            <Link
              to="/collections"
              className="inline-flex items-center justify-center gap-2 px-6 py-3 border border-neutral-900 text-neutral-900 rounded-sm font-medium hover:bg-neutral-900 hover:text-white transition-all"
            >
              <Search className="w-4 h-4" /> Browse Collections
            </Link>
            <Link
              to="/appointments"
              className="inline-flex items-center justify-center gap-2 px-6 py-3 text-neutral-600 font-medium hover:text-neutral-900 transition-all"
            >
              <Calendar className="w-4 h-4" /> Book Appointment
            </Link>
          </div>
        </div>
      </FadeIn>
    </div>
  );
}
