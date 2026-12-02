import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { FadeIn } from '../components/ui/Animated';
import { Button } from '../components/ui';
import { useFabrics } from '../hooks';
import { useSeoMeta } from '../hooks/useSeoMeta';
import { cn } from '../lib/utils';
import type { Fabric } from '../types';

const fabricCategories = [
  'All',
  'Cotton Blend',
  'Luxury Wool',
  'Premium Cotton',
  'Natural Fiber',
  'Woven',
];

export function FabricsPage() {
  useSeoMeta({
    title: 'Fabric Library',
    description: 'Explore our curated collection of premium fabrics — cotton, wool, linen and more, sourced from the world\'s finest mills.',
    canonical: '/fabrics',
  });
  const { fabrics } = useFabrics();
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [hoveredFabric, setHoveredFabric] = useState<string | null>(null);

  const filteredFabrics = selectedCategory === 'All'
    ? fabrics
    : fabrics.filter((f) => f.category === selectedCategory);

  const uniqueCategories = [...new Set(fabrics.map((f) => f.category))];

  return (
    <div className="min-h-screen bg-white">
      {/* Hero */}
      <section className="relative h-[40vh] bg-neutral-900 overflow-hidden">
        <div className="absolute inset-0">
          <img
            src="https://images.pexels.com/photos/3761502/pexels-photo-3761502.jpeg?auto=compress&cs=tinysrgb&w=1920"
            alt="Fabric Library"
            className="w-full h-full object-cover opacity-30"
            loading="lazy"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-black/30 to-transparent" />
        </div>

        <div className="relative container-custom h-full flex items-center">
          <FadeIn>
            <span className="text-gold-400 text-sm tracking-[0.3em] uppercase mb-4 block">Premium Materials</span>
            <h1 className="font-display text-4xl md:text-5xl lg:text-6xl text-white font-semibold">
              Fabric Library
            </h1>
            <p className="text-neutral-300 mt-4 max-w-xl">
              Explore our curated collection of premium fabrics, sourced from the world's finest mills.
            </p>
          </FadeIn>
        </div>
      </section>

      {/* Category Filters */}
      <section className="py-12 border-b border-neutral-100 bg-beige-50">
        <div className="container-custom">
          <div className="flex flex-wrap gap-3 justify-center">
            {['All', ...uniqueCategories].map((category) => (
              <button
                key={category}
                onClick={() => setSelectedCategory(category)}
                className={cn(
                  "px-5 py-2 rounded-full text-sm font-medium transition-all",
                  selectedCategory === category
                    ? "bg-neutral-900 text-white"
                    : "bg-white text-neutral-600 hover:bg-neutral-100 border border-neutral-200"
                )}
              >
                {category}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Fabrics Grid */}
      <section className="section">
        <div className="container-custom">
          <div className="grid md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
            {filteredFabrics.map((fabric, index) => (
              <FadeIn key={fabric.id} delay={index * 50}>
                <FabricCard
                  fabric={fabric}
                  isHovered={hoveredFabric === fabric.id}
                  onHover={() => setHoveredFabric(fabric.id)}
                  onLeave={() => setHoveredFabric(null)}
                />
              </FadeIn>
            ))}
          </div>

          {filteredFabrics.length === 0 && (
            <div className="text-center py-16">
              <p className="text-neutral-500">No fabrics found in this category.</p>
            </div>
          )}
        </div>
      </section>

      {/* CTA */}
      <section className="section-beige">
        <div className="container-custom text-center">
          <FadeIn>
            <h2 className="font-display text-3xl md:text-4xl font-semibold text-neutral-900 mb-4">
              Need Help Choosing?
            </h2>
            <p className="text-neutral-600 max-w-2xl mx-auto mb-8">
              Our master tailors are here to guide you through the fabric selection process.
              Book a consultation to learn more about our premium materials.
            </p>
            <Button variant="gold" size="lg">
              <Link to="/appointments">Book a Consultation</Link>
            </Button>
          </FadeIn>
        </div>
      </section>
    </div>
  );
}

function FabricCard({ fabric, isHovered, onHover, onLeave }: { fabric: Fabric; isHovered: boolean; onHover: () => void; onLeave: () => void }) {
  const properties = fabric.properties as Record<string, any> || {};

  return (
    <div
      className="group relative bg-white rounded-2xl overflow-hidden shadow-soft transition-all duration-500 hover:shadow-soft-xl hover:-translate-y-1"
      onMouseEnter={onHover}
      onMouseLeave={onLeave}
    >
      {/* Image */}
      <div className="relative aspect-square overflow-hidden bg-neutral-100">
        <img
          src={fabric.image_url || `https://images.pexels.com/photos/3761502/pexels-photo-3761502.jpeg?auto=compress&cs=tinysrgb&w=600`}
          alt={fabric.name}
          className="w-full h-full object-cover img-zoom"
          loading="lazy"
        />

        {/* Overlay with Properties */}
        <div className={cn(
          "absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent flex flex-col justify-end p-6 transition-opacity duration-500",
          isHovered ? "opacity-100" : "opacity-0"
        )}>
          <div className="text-white space-y-2">
            {properties.breathable && (
              <div className="flex items-center gap-2 text-sm">
                <svg className="w-4 h-4 text-gold-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
                <span>Breathable</span>
              </div>
            )}
            {properties.wrinkleResistant && (
              <div className="flex items-center gap-2 text-sm">
                <svg className="w-4 h-4 text-gold-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
                <span>Wrinkle Resistant</span>
              </div>
            )}
            {properties.warmth && (
              <div className="flex items-center gap-2 text-sm">
                <svg className="w-4 h-4 text-gold-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
                <span>Warm & Cozy</span>
              </div>
            )}
          </div>
        </div>

        {/* Category Badge */}
        <span className="absolute top-4 left-4 px-3 py-1 bg-white/90 text-xs font-medium text-neutral-900 uppercase tracking-wider rounded-full">
          {fabric.category}
        </span>
      </div>

      {/* Content */}
      <div className="p-6">
        <h3 className="font-display text-lg font-semibold text-neutral-900 mb-2">
          {fabric.name}
        </h3>
        <p className="text-sm text-neutral-600 line-clamp-2">
          {fabric.description || 'Premium quality fabric with exceptional properties for bespoke garments.'}
        </p>

        {fabric.price_modifier > 0 && (
          <p className="text-sm text-gold-600 mt-2">
            +{fabric.price_modifier}% premium
          </p>
        )}
        {/* Care Instructions */}
        {fabric.care_tips && (
          <div className="mt-4 pt-4 border-t border-neutral-100">
            <p className="text-xs font-medium text-neutral-500 uppercase tracking-wider mb-1">Care Instructions</p>
            <p className="text-sm text-neutral-600">{fabric.care_tips}</p>
          </div>
        )}

        {/* Recommended Use */}
        {fabric.recommended_use && (
          <div className="mt-3">
            <p className="text-xs font-medium text-neutral-500 uppercase tracking-wider mb-1">Recommended Use</p>
            <p className="text-sm text-neutral-600">{fabric.recommended_use}</p>
          </div>
        )}

        {/* Luxury Rating */}
        {fabric.luxury_rating && (
          <div className="mt-3 flex items-center gap-2">
            <span className="text-xs font-medium text-neutral-500 uppercase tracking-wider">Luxury Rating</span>
            <div className="flex gap-0.5">
              {Array.from({ length: 5 }).map((_, i) => (
                <span key={i} className={cn('w-4 h-4 rounded-full', i < fabric.luxury_rating! ? 'bg-gold-500' : 'bg-neutral-200')} />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
