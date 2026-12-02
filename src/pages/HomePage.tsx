import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Play, Scissors, Ruler, Sparkles, Truck, ChevronDown, Users } from 'lucide-react';
import { Button } from '../components/ui';
import { FadeIn, CountUp } from '../components/ui/Animated';
import { useCollections, useFeaturedProducts, useTestimonials } from '../hooks';
import { useSeoMeta } from '../hooks/useSeoMeta';
import { formatCurrency, cn } from '../lib/utils';
import { siteConfig, type TailoringStep } from '../types';

// Editorial Feature Card Icons
const ScissorsIcon = () => (
  <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M14.121 14.121L19 19m-7-7l7-7m-7 7l-2.879 2.879M12 12L9.121 9.121m0 5.758a3 3 0 10-4.243 4.243 3 3 0 004.243-4.243zm0-5.758a3 3 0 10-4.243-4.243 3 3 0 004.243 4.243z" />
  </svg>
);

const FabricIcon = () => (
  <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M4 5a1 1 0 011-1h14a1 1 0 011 1v2a1 1 0 01-1 1H5a1 1 0 01-1-1V5zM4 13a1 1 0 011-1h6a1 1 0 011 1v6a1 1 0 01-1 1H5a1 1 0 01-1-1v-6zM16 13a1 1 0 011-1h2a1 1 0 011 1v6a1 1 0 01-1 1h-2a1 1 0 01-1-1v-6z" />
  </svg>
);

const FitIcon = () => (
  <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
  </svg>
);

const ConsultationIcon = () => (
  <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
  </svg>
);

const tailoringSteps: TailoringStep[] = [
  { number: 1, title: 'Consultation', description: 'Share your vision with our expert stylists and discuss your perfect garment', icon: 'consultation' },
  { number: 2, title: 'Measurements', description: 'Precise measurements taken to ensure your perfect fit', icon: 'measure' },
  { number: 3, title: 'Pattern Drafting', description: 'Custom patterns created specifically for your unique measurements', icon: 'pattern' },
  { number: 4, title: 'Fabric Selection', description: 'Choose from our curated collection of premium fabrics', icon: 'fabric' },
  { number: 5, title: 'Precision Cutting', description: 'Expert cutting ensures every piece aligns perfectly', icon: 'cutting' },
  { number: 6, title: 'Expert Sewing', description: 'Handcrafted by skilled artisans with meticulous attention', icon: 'sewing' },
  { number: 7, title: 'Final Fitting', description: 'Try on your garment for adjustments and refinement', icon: 'fitting' },
  { number: 8, title: 'Quality Inspection', description: 'Rigorous quality check before delivery to you', icon: 'inspection' },
] as const;

export function HomePage() {
  useSeoMeta({
    title: undefined,
    description: 'FRIPET Fashion — Bespoke tailoring and modern African luxury. Custom garments that reflect your personality, confidence, and lifestyle. Tailored to fit, crafted to impress.',
    canonical: '/',
  });
  const { collections } = useCollections();
  const { featuredProducts } = useFeaturedProducts();
  const { testimonials } = useTestimonials(true);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setIsLoaded(true), 100);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="overflow-hidden">
      {/* Cinematic Hero Section */}
      <section className="relative h-screen min-h-[700px] flex items-center justify-center overflow-hidden">
        {/* Background Image with Ken Burns Effect */}
        <div className="absolute inset-0">
          <div className={cn(
            "absolute inset-0 w-[105%] h-[105%] -left-[2.5%] -top-[2.5%]",
            "animate-[slowZoom_20s_ease-in-out_infinite_alternate]"
          )}>
            <img
              src="https://images.pexels.com/photos/7641217/pexels-photo-7641217.jpeg?auto=compress&cs=tinysrgb&w=1920"
              alt="Master tailor crafting luxury garments"
              className="w-full h-full object-cover"
            />
          </div>
          {/* Dark Overlay 65-70% */}
          <div className="absolute inset-0 bg-black/[0.68]" />
        </div>

        {/* Luxury Grain Texture Overlay */}
        <div
          className="absolute inset-0 opacity-[0.04] pointer-events-none"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)'/%3E%3C/svg%3E")`,
          }}
        />

        {/* Subtle Gold Glow Behind Content */}
        <div className="absolute top-1/2 left-[15%] -translate-y-1/2 w-[600px] h-[600px] bg-gold-500/[0.03] rounded-full blur-[100px] pointer-events-none" />
        <div className="absolute top-[40%] left-[25%] w-[300px] h-[300px] bg-gold-400/[0.05] rounded-full blur-[80px] pointer-events-none" />

        {/* Content - Centered Vertically, Slightly Left Aligned */}
        <div className="relative z-10 w-full max-w-7xl mx-auto px-6 md:px-12 lg:px-20">
          <div className="max-w-2xl lg:max-w-3xl">
            {/* Headline */}
            <div className={cn(
              "transition-all duration-1000 ease-out",
              isLoaded ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
            )}>
              <h1 className="font-display text-5xl sm:text-6xl md:text-7xl lg:text-8xl text-white font-semibold leading-[1.1] tracking-tight">
                Every Stitch
                <br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-gold-300 via-gold-400 to-gold-500">
                  Tells Your Story
                </span>
              </h1>
            </div>

            {/* Subtitle */}
            <div className={cn(
              "transition-all duration-1000 ease-out delay-200",
              isLoaded ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
            )}
            style={{ transitionDelay: '200ms' }}
            >
              <p className="mt-8 text-lg md:text-xl lg:text-2xl text-neutral-300/90 leading-relaxed max-w-xl font-light">
                Experience bespoke tailoring and modern African luxury crafted with precision, passion, and timeless elegance.
              </p>
              <p className="mt-4 text-base md:text-lg text-neutral-400/80 leading-relaxed max-w-xl font-light">
                Every garment is designed to celebrate confidence, individuality, and exceptional craftsmanship.
              </p>
            </div>

            {/* Buttons */}
            <div className={cn(
              "flex flex-col sm:flex-row gap-4 sm:gap-6 mt-12 transition-all duration-1000 ease-out",
              isLoaded ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
            )}
            style={{ transitionDelay: '400ms' }}
            >
              {/* Primary Button - Black with Gold Hover */}
              <Link
                to="/collections"
                className="group inline-flex items-center justify-center gap-3 px-8 py-4 bg-neutral-900 text-white text-base font-medium tracking-wide rounded-sm border border-neutral-800 hover:bg-neutral-800 transition-all duration-500 hover:shadow-[0_0_40px_-10px_rgba(212,175,55,0.4)]"
              >
                <span>Explore Collections</span>
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform duration-300" />
              </Link>

              {/* Secondary Button - Transparent with Gold */}
              <Link
                to="/appointments"
                className="group inline-flex items-center justify-center gap-3 px-8 py-4 bg-transparent text-gold-400 text-base font-medium tracking-wide rounded-sm border-2 border-gold-500/60 hover:bg-gold-500 hover:text-neutral-900 hover:border-gold-500 transition-all duration-500"
              >
                <span>Book Consultation</span>
              </Link>
            </div>
          </div>
        </div>

        {/* Elegant Scroll Indicator */}
        <div className={cn(
          "absolute bottom-10 left-1/2 -translate-x-1/2 transition-all duration-1000",
          isLoaded ? "opacity-100" : "opacity-0"
        )}
        style={{ transitionDelay: '600ms' }}
        >
          <div className="flex flex-col items-center gap-3">
            <span className="text-xs text-neutral-500 tracking-[0.2em] uppercase">Scroll</span>
            <div className="relative w-6 h-10 rounded-full border border-gold-500/40 flex items-start justify-center pt-2">
              <div className="w-1 h-2 bg-gold-500/70 rounded-full animate-[scrollPulse_2s_ease-in-out_infinite]" />
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="bg-neutral-900 py-16">
        <div className="container-custom">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            <div>
              <CountUp end={500} suffix="+" duration={2000} className="block text-3xl md:text-4xl font-display font-semibold text-white mb-2" />
              <p className="text-neutral-400 text-sm uppercase tracking-wider">Happy Clients</p>
            </div>
            <div>
              <CountUp end={15} suffix="+" duration={2000} className="block text-3xl md:text-4xl font-display font-semibold text-white mb-2" />
              <p className="text-neutral-400 text-sm uppercase tracking-wider">Years Experience</p>
            </div>
            <div>
              <CountUp end={2000} suffix="+" duration={2000} className="block text-3xl md:text-4xl font-display font-semibold text-white mb-2" />
              <p className="text-neutral-400 text-sm uppercase tracking-wider">Garments Crafted</p>
            </div>
            <div>
              <CountUp end={50} suffix="+" duration={2000} className="block text-3xl md:text-4xl font-display font-semibold text-white mb-2" />
              <p className="text-neutral-400 text-sm uppercase tracking-wider">Premium Fabrics</p>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Collections */}
      <section className="section-beige">
        <div className="container-custom">
          <FadeIn className="flex flex-col md:flex-row md:items-end md:justify-between gap-6 mb-16">
            <div>
              <span className="text-gold-600 text-sm tracking-[0.3em] uppercase mb-4 block">Our Collections</span>
              <h2 className="font-display text-3xl md:text-4xl font-semibold text-neutral-900">
                Signature Collections
              </h2>
            </div>
            <Link
              to="/collections"
              className="group inline-flex items-center gap-2 text-neutral-600 hover:text-neutral-900 transition-colors"
            >
              <span>View All Collections</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </Link>
          </FadeIn>

          {/* Collection Shelves */}
          <div className="space-y-20">
            {collections.slice(0, 4).map((collection, index) => (
              <CollectionShelf
                key={collection.id}
                collection={collection}
                reverse={index % 2 === 1}
              />
            ))}
          </div>

          <FadeIn delay={100} className="mt-16 text-center">
            <Button variant="secondary" size="lg" rightIcon={<ArrowRight className="w-5 h-5" />}>
              <Link to="/collections">View All Collections</Link>
            </Button>
          </FadeIn>
        </div>
      </section>

      {/* Editorial Brand Story */}
      <section className="relative py-28 md:py-36 overflow-hidden" style={{ backgroundColor: '#F5F1EA' }}>
        {/* Faint Fabric Texture */}
        <div
          className="absolute inset-0 opacity-[0.03] pointer-events-none"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg width='100' height='100' viewBox='0 0 100 100' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M0 0h100v100H0z' fill='none'/%3E%3Cpath d='M0 50h100M50 0v100' stroke='%23000' stroke-width='0.5'/%3E%3C/svg%3E")`,
          }}
        />

        <div className="container-custom relative">
          <div className="grid lg:grid-cols-2 gap-16 lg:gap-24 items-start">
            {/* Image */}
            <FadeIn direction="left" className="relative lg:sticky lg:top-32">
              <div className="relative overflow-hidden rounded-2xl shadow-soft-xl group">
                <img
                  src="https://images.pexels.com/photos/7641217/pexels-photo-7641217.jpeg?auto=compress&cs=tinysrgb&w=1000"
                  alt="Master tailor crafting luxury garments at FRIPET Fashion"
                  className="w-full aspect-[4/5] object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                />
                {/* Subtle overlay */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/20 via-transparent to-transparent" />
              </div>
              {/* Decorative accent */}
              <div className="absolute -z-10 -bottom-6 -right-6 w-full h-full bg-gold-200/30 rounded-2xl" />
            </FadeIn>

            {/* Content */}
            <div className="flex flex-col">
              {/* Section Title */}
              <FadeIn>
                <span className="text-gold-600 text-xs tracking-[0.35em] uppercase mb-6 block font-light">
                  THE HEART OF FRIPET FASHION
                </span>
                <h2 className="font-display text-4xl md:text-5xl lg:text-6xl text-neutral-900 font-semibold leading-[1.15] tracking-tight mb-10">
                  Our Story
                </h2>
              </FadeIn>

              {/* Editorial Headline */}
              <FadeIn delay={100}>
                <h3 className="font-serif text-2xl md:text-3xl lg:text-4xl text-neutral-800 font-light leading-snug mb-10 italic">
                  Crafting Confidence,
                  <br />
                  <span className="text-gold-700">One Stitch at a Time.</span>
                </h3>
              </FadeIn>

              {/* Body Content */}
              <FadeIn delay={200}>
                <div className="space-y-6 text-neutral-700 leading-[1.8] text-lg max-w-xl font-light">
                  <p>
                    At FRIPET Fashion, every garment begins with a conversation, a vision, and a commitment to exceptional craftsmanship.
                  </p>
                  <p>
                    We believe clothing is more than fabric and thread—it is a reflection of confidence, culture, and individuality. Every design is carefully crafted to celebrate the person wearing it, blending timeless tailoring with contemporary African elegance.
                  </p>
                  <p>
                    From the first measurement to the final stitch, every detail is handled with patience, precision, and pride. Our goal is not simply to make clothes, but to create pieces that become part of life's most meaningful moments.
                  </p>
                </div>
              </FadeIn>

              {/* Feature Cards */}
              <div className="grid sm:grid-cols-2 gap-5 mt-12">
                <FadeIn delay={300}>
                  <div className="group p-6 bg-white/60 backdrop-blur-sm rounded-xl border border-neutral-200/50 hover:shadow-soft-lg hover:border-gold-300/50 transition-all duration-500">
                    <div className="w-12 h-12 rounded-full bg-gold-100 flex items-center justify-center text-gold-700 mb-4">
                      <ScissorsIcon />
                    </div>
                    <h4 className="font-serif text-lg font-medium text-neutral-900 mb-2">Luxury Craftsmanship</h4>
                    <p className="text-sm text-neutral-600 leading-relaxed font-light">
                      Every garment is handcrafted with precision and attention to detail.
                    </p>
                  </div>
                </FadeIn>

                <FadeIn delay={400}>
                  <div className="group p-6 bg-white/60 backdrop-blur-sm rounded-xl border border-neutral-200/50 hover:shadow-soft-lg hover:border-gold-300/50 transition-all duration-500">
                    <div className="w-12 h-12 rounded-full bg-gold-100 flex items-center justify-center text-gold-700 mb-4">
                      <FabricIcon />
                    </div>
                    <h4 className="font-serif text-lg font-medium text-neutral-900 mb-2">Premium Fabrics</h4>
                    <p className="text-sm text-neutral-600 leading-relaxed font-light">
                      We carefully select quality materials that combine comfort, durability, and elegance.
                    </p>
                  </div>
                </FadeIn>

                <FadeIn delay={500}>
                  <div className="group p-6 bg-white/60 backdrop-blur-sm rounded-xl border border-neutral-200/50 hover:shadow-soft-lg hover:border-gold-300/50 transition-all duration-500">
                    <div className="w-12 h-12 rounded-full bg-gold-100 flex items-center justify-center text-gold-700 mb-4">
                      <FitIcon />
                    </div>
                    <h4 className="font-serif text-lg font-medium text-neutral-900 mb-2">Perfect Fit</h4>
                    <p className="text-sm text-neutral-600 leading-relaxed font-light">
                      Every piece is tailored to complement your unique style and measurements.
                    </p>
                  </div>
                </FadeIn>

                <FadeIn delay={600}>
                  <div className="group p-6 bg-white/60 backdrop-blur-sm rounded-xl border border-neutral-200/50 hover:shadow-soft-lg hover:border-gold-300/50 transition-all duration-500">
                    <div className="w-12 h-12 rounded-full bg-gold-100 flex items-center justify-center text-gold-700 mb-4">
                      <ConsultationIcon />
                    </div>
                    <h4 className="font-serif text-lg font-medium text-neutral-900 mb-2">Personal Consultation</h4>
                    <p className="text-sm text-neutral-600 leading-relaxed font-light">
                      We work closely with every client to create clothing that reflects their personality and occasion.
                    </p>
                  </div>
                </FadeIn>
              </div>

              {/* Quote Block */}
              <FadeIn delay={700}>
                <div className="mt-14 pl-8 border-l-2 border-gold-400 relative">
                  <span className="absolute -left-4 top-0 text-5xl text-gold-400/30 font-serif leading-none">&ldquo;</span>
                  <blockquote className="font-serif text-xl md:text-2xl text-neutral-800 italic leading-relaxed font-light">
                    True luxury is not created by machines. It is crafted by skilled hands with patience, passion, and purpose.
                  </blockquote>
                  <span className="absolute -right-4 bottom-0 text-5xl text-gold-400/30 font-serif leading-none">&rdquo;</span>
                </div>
              </FadeIn>

              {/* Call to Action */}
              <FadeIn delay={800}>
                <div className="flex flex-col sm:flex-row gap-4 sm:gap-6 mt-14">
                  <Link
                    to="/appointments"
                    className="group inline-flex items-center justify-center gap-3 px-8 py-4 bg-neutral-900 text-white text-base font-medium tracking-wide rounded-sm border border-neutral-800 hover:bg-neutral-800 transition-all duration-500 hover:shadow-[0_0_40px_-10px_rgba(212,175,55,0.4)]"
                  >
                    <span>Book a Consultation</span>
                    <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform duration-300" />
                  </Link>
                  <Link
                    to="/collections"
                    className="group inline-flex items-center justify-center gap-3 px-8 py-4 bg-transparent text-neutral-900 text-base font-medium tracking-wide rounded-sm border-2 border-gold-500/60 hover:bg-gold-500 hover:text-white hover:border-gold-500 transition-all duration-500"
                  >
                    <span>Explore Our Craftsmanship</span>
                  </Link>
                </div>
              </FadeIn>
            </div>
          </div>
        </div>
      </section>

      {/* Why Choose FRIPET Fashion */}
      <section className="relative py-28 md:py-36 overflow-hidden" style={{ backgroundColor: '#F5F1EA' }}>
        {/* Subtle Woven Fabric Texture */}
        <div
          className="absolute inset-0 opacity-[0.02] pointer-events-none"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg width='80' height='80' viewBox='0 0 80 80' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' stroke='%23000' stroke-width='0.5'%3E%3Cpath d='M0 20h80M0 40h80M0 60h80'/%3E%3Cpath d='M20 0v80M40 0v80M60 0v80'/%3E%3C/g%3E%3C/svg%3E")`,
          }}
        />

        <div className="container-custom relative">
          {/* Section Header */}
          <FadeIn className="text-center mb-16 md:mb-20">
            <span className="text-gold-600 text-xs tracking-[0.35em] uppercase mb-6 block font-light">
              WHY CHOOSE FRIPET FASHION
            </span>
            <h2 className="font-display text-4xl md:text-5xl lg:text-6xl text-neutral-900 font-semibold leading-[1.15] tracking-tight mb-8">
              Crafted for Those Who Expect More
            </h2>
            <p className="text-lg text-neutral-600 leading-relaxed max-w-2xl mx-auto font-light">
              Every garment we create is the result of careful craftsmanship, premium materials, and a commitment to delivering clothing that reflects confidence, elegance, and individuality.
            </p>
          </FadeIn>

          {/* Feature Cards Grid */}
          <div className="grid md:grid-cols-2 gap-6 lg:gap-8 max-w-5xl mx-auto">
            {/* Card 1 - Luxury Craftsmanship */}
            <FadeIn delay={100}>
              <div className="group p-8 lg:p-10 bg-[#FAF8F5] rounded-xl border border-gold-200/60 hover:shadow-soft-xl hover:border-gold-300/80 transition-all duration-500">
                <div className="flex items-start gap-6">
                  <div className="w-12 h-12 flex-shrink-0 rounded-full bg-gold-100 flex items-center justify-center text-gold-700">
                    <ScissorsIcon />
                  </div>
                  <div className="flex-1">
                    <div className="w-12 h-px bg-gold-400 mb-4" />
                    <h3 className="font-serif text-xl font-medium text-neutral-900 mb-3">Luxury Craftsmanship</h3>
                    <p className="text-neutral-600 leading-relaxed font-light">
                      Every stitch is completed with patience, precision, and attention to detail by skilled artisans.
                    </p>
                  </div>
                </div>
              </div>
            </FadeIn>

            {/* Card 2 - Premium Fabrics */}
            <FadeIn delay={200}>
              <div className="group p-8 lg:p-10 bg-[#FAF8F5] rounded-xl border border-gold-200/60 hover:shadow-soft-xl hover:border-gold-300/80 transition-all duration-500">
                <div className="flex items-start gap-6">
                  <div className="w-12 h-12 flex-shrink-0 rounded-full bg-gold-100 flex items-center justify-center text-gold-700">
                    <FabricIcon />
                  </div>
                  <div className="flex-1">
                    <div className="w-12 h-px bg-gold-400 mb-4" />
                    <h3 className="font-serif text-xl font-medium text-neutral-900 mb-3">Premium Fabrics</h3>
                    <p className="text-neutral-600 leading-relaxed font-light">
                      We carefully select quality fabrics that combine elegance, durability, and comfort for every occasion.
                    </p>
                  </div>
                </div>
              </div>
            </FadeIn>

            {/* Card 3 - Perfect Fit */}
            <FadeIn delay={300}>
              <div className="group p-8 lg:p-10 bg-[#FAF8F5] rounded-xl border border-gold-200/60 hover:shadow-soft-xl hover:border-gold-300/80 transition-all duration-500">
                <div className="flex items-start gap-6">
                  <div className="w-12 h-12 flex-shrink-0 rounded-full bg-gold-100 flex items-center justify-center text-gold-700">
                    <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M3 6l3 1m0 0l-3 9a5.002 5.002 0 006.001 0M6 7l3 9M6 7l6-2m6 2l3-1m-3 1l-3 9a5.002 5.002 0 006.001 0M18 7l3 9m-3-9l-6-2m-6 2l6 2m0 0l3 9m-3-9l-3 9" />
                    </svg>
                  </div>
                  <div className="flex-1">
                    <div className="w-12 h-px bg-gold-400 mb-4" />
                    <h3 className="font-serif text-xl font-medium text-neutral-900 mb-3">Perfect Fit</h3>
                    <p className="text-neutral-600 leading-relaxed font-light">
                      Every garment is tailored around your measurements to ensure confidence and comfort.
                    </p>
                  </div>
                </div>
              </div>
            </FadeIn>

            {/* Card 4 - Personal Experience */}
            <FadeIn delay={400}>
              <div className="group p-8 lg:p-10 bg-[#FAF8F5] rounded-xl border border-gold-200/60 hover:shadow-soft-xl hover:border-gold-300/80 transition-all duration-500">
                <div className="flex items-start gap-6">
                  <div className="w-12 h-12 flex-shrink-0 rounded-full bg-gold-100 flex items-center justify-center text-gold-700">
                    <ConsultationIcon />
                  </div>
                  <div className="flex-1">
                    <div className="w-12 h-px bg-gold-400 mb-4" />
                    <h3 className="font-serif text-xl font-medium text-neutral-900 mb-3">Personal Experience</h3>
                    <p className="text-neutral-600 leading-relaxed font-light">
                      From consultation to final fitting, every client receives personalized attention throughout the tailoring journey.
                    </p>
                  </div>
                </div>
              </div>
            </FadeIn>
          </div>

          {/* Bottom Statement */}
          <FadeIn delay={500} className="text-center mt-16 md:mt-20">
            <h3 className="font-display text-2xl md:text-3xl text-neutral-900 font-semibold mb-6">
              More Than Fashion
            </h3>
            <p className="text-lg text-neutral-600 leading-relaxed max-w-2xl mx-auto font-light mb-10">
              At FRIPET Fashion, we do not simply create garments—we create lasting impressions through timeless design, exceptional craftsmanship, and personalized service.
            </p>

            {/* CTA Button */}
            <Link
              to="/appointments"
              className="group inline-flex items-center justify-center gap-3 px-10 py-4 bg-neutral-900 text-white text-base font-medium tracking-wide rounded-sm border border-neutral-800 hover:bg-neutral-800 transition-all duration-500 hover:shadow-[0_0_40px_-10px_rgba(212,175,55,0.4)]"
            >
              <span>Book Your Consultation</span>
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform duration-300" />
            </Link>
          </FadeIn>
        </div>
      </section>

      {/* Craftsmanship Counter */}
      <section className="relative py-20 md:py-28 overflow-hidden bg-neutral-900">
        {/* Subtle Fabric Texture */}
        <div
          className="absolute inset-0 opacity-[0.02] pointer-events-none"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg width='100' height='100' viewBox='0 0 100 100' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M0 0h100v100H0z' fill='none'/%3E%3Cpath d='M0 25h100M0 50h100M0 75h100M25 0v100M50 0v100M75 0v100' stroke='%23fff' stroke-width='0.3'/%3E%3C/svg%3E")`,
          }}
        />

        {/* Decorative Gold Lines */}
        <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-gold-500/30 to-transparent" />
        <div className="absolute bottom-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-gold-500/30 to-transparent" />

        <div className="container-custom relative">
          {/* Section Header */}
          <FadeIn className="text-center mb-14">
            <span className="text-gold-500 text-xs tracking-[0.35em] uppercase mb-4 block font-light">
              NUMBERS THAT SPEAK
            </span>
            <h2 className="font-display text-3xl md:text-4xl text-white font-semibold tracking-tight">
              A Legacy of Excellence
            </h2>
          </FadeIn>

          {/* Counter Grid */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-12">
            <FadeIn delay={100}>
              <div className="text-center group">
                <div className="relative inline-block mb-3">
                  <CountUp
                    end={500}
                    suffix="+"
                    duration={2000}
                    className="block text-4xl md:text-5xl lg:text-6xl font-display font-semibold text-transparent bg-clip-text bg-gradient-to-r from-gold-400 to-gold-600"
                  />
                  <div className="absolute -inset-4 bg-gold-500/5 rounded-full blur-xl group-hover:bg-gold-500/10 transition-colors duration-500 -z-10" />
                </div>
                <p className="text-neutral-400 text-sm tracking-wider uppercase">Happy Clients</p>
              </div>
            </FadeIn>

            <FadeIn delay={200}>
              <div className="text-center group">
                <div className="relative inline-block mb-3">
                  <CountUp
                    end={2000}
                    suffix="+"
                    duration={2000}
                    className="block text-4xl md:text-5xl lg:text-6xl font-display font-semibold text-transparent bg-clip-text bg-gradient-to-r from-gold-400 to-gold-600"
                  />
                  <div className="absolute -inset-4 bg-gold-500/5 rounded-full blur-xl group-hover:bg-gold-500/10 transition-colors duration-500 -z-10" />
                </div>
                <p className="text-neutral-400 text-sm tracking-wider uppercase">Garments Crafted</p>
              </div>
            </FadeIn>

            <FadeIn delay={300}>
              <div className="text-center group">
                <div className="relative inline-block mb-3">
                  <CountUp
                    end={15}
                    suffix="+"
                    duration={2000}
                    className="block text-4xl md:text-5xl lg:text-6xl font-display font-semibold text-transparent bg-clip-text bg-gradient-to-r from-gold-400 to-gold-600"
                  />
                  <div className="absolute -inset-4 bg-gold-500/5 rounded-full blur-xl group-hover:bg-gold-500/10 transition-colors duration-500 -z-10" />
                </div>
                <p className="text-neutral-400 text-sm tracking-wider uppercase">Years Experience</p>
              </div>
            </FadeIn>

            <FadeIn delay={400}>
              <div className="text-center group">
                <div className="relative inline-block mb-3">
                  <CountUp
                    end={50}
                    suffix="+"
                    duration={2000}
                    className="block text-4xl md:text-5xl lg:text-6xl font-display font-semibold text-transparent bg-clip-text bg-gradient-to-r from-gold-400 to-gold-600"
                  />
                  <div className="absolute -inset-4 bg-gold-500/5 rounded-full blur-xl group-hover:bg-gold-500/10 transition-colors duration-500 -z-10" />
                </div>
                <p className="text-neutral-400 text-sm tracking-wider uppercase">Premium Fabrics</p>
              </div>
            </FadeIn>
          </div>

          {/* Bottom Tagline */}
          <FadeIn delay={500} className="text-center mt-14">
            <p className="text-neutral-500 text-sm tracking-wider uppercase font-light">
              Trusted by discerning clients across Nigeria and beyond
            </p>
          </FadeIn>
        </div>
      </section>

      {/* Tailoring Process */}
      <section className="section-dark relative overflow-hidden">
        {/* Background Pattern */}
        <div className="absolute inset-0 opacity-5">
          <div className="absolute inset-0" style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='1'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
          }} />
        </div>

        <div className="relative container-custom">
          <FadeIn className="text-center mb-16">
            <span className="text-gold-500 text-sm tracking-[0.3em] uppercase mb-4 block">The Journey</span>
            <h2 className="font-display text-3xl md:text-4xl font-semibold text-white mb-4">
              Bespoke Tailoring Process
            </h2>
            <p className="text-neutral-400 max-w-2xl mx-auto">
              From your first consultation to the moment you slip on your custom garment,
              experience the FRIPET difference at every step.
            </p>
          </FadeIn>

          {/* Steps */}
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
            {tailoringSteps.map((step, index) => (
              <FadeIn key={step.number} delay={index * 100}>
                <div className="relative text-center">
                  {/* Connector Line - horizontal between items in same row */}
                  {index < tailoringSteps.length - 1 && (index % 4) !== 3 && (
                    <div className="hidden lg:block absolute top-10 left-1/2 w-full h-px bg-gradient-to-r from-gold-500/50 to-transparent" />
                  )}

                  <div className="relative z-10 w-20 h-20 mx-auto mb-6 rounded-full bg-gradient-to-br from-gold-500 to-gold-600 flex items-center justify-center text-white shadow-glow">
                    {step.icon === 'consultation' && <Users className="w-8 h-8" />}
                    {step.icon === 'measure' && <Ruler className="w-8 h-8" />}
                    {step.icon === 'pattern' && <div className="w-8 h-8 text-white"><svg fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M9 17V7m0 10a2 2 0 01-2 2H5a2 2 0 01-2-2V7a2 2 0 012-2h2a2 2 0 012 2m0 10a2 2 0 002 2h2a2 2 0 002-2M9 7a2 2 0 012-2h2a2 2 0 012 2m0 10V7m0 10a2 2 0 002 2h2a2 2 0 002-2V7a2 2 0 00-2-2h-2a2 2 0 00-2 2" /></svg></div>}
                    {step.icon === 'fabric' && <div className="w-8 h-8 text-white"><svg fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M4 5a1 1 0 011-1h14a1 1 0 011 1v2a1 1 0 01-1 1H5a1 1 0 01-1-1V5zM4 13a1 1 0 011-1h6a1 1 0 011 1v6a1 1 0 01-1 1H5a1 1 0 01-1-1v-6zM16 13a1 1 0 011-1h2a1 1 0 011 1v6a1 1 0 01-1 1h-2a1 1 0 01-1-1v-6z" /></svg></div>}
                    {step.icon === 'cutting' && <Scissors className="w-8 h-8" />}
                    {step.icon === 'sewing' && <div className="w-8 h-8 text-white"><svg fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M4.26 10.147a60.436 60.436 0 00-.491 6.347A48.627 48.627 0 0112 20.904a48.627 48.627 0 018.232-4.41 60.46 60.46 0 00-.491-6.347m-15.482 0a50.617 50.617 0 00-2.658.813A59.9 59.9 0 0112 20.904a59.9 59.9 0 018.893-4.374m-15.482 0L12 12m0 0l7.741-5.853M12 12L4.259 6.147m0 7.293l7.741-5.853m0 0l7.741 5.853" /></svg></div>}
                    {step.icon === 'fitting' && <div className="w-8 h-8 text-white"><svg fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z" /></svg></div>}
                    {step.icon === 'inspection' && <div className="w-8 h-8 text-white"><svg fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg></div>}
                  </div>

                  <span className="inline-block text-gold-500/50 text-sm font-semibold mb-2">
                    STEP {step.number}
                  </span>
                  <h3 className="text-white font-display text-xl font-semibold mb-2">
                    {step.title}
                  </h3>
                  <p className="text-neutral-400 text-sm">
                    {step.description}
                  </p>
                </div>
              </FadeIn>
            ))}
          </div>

          <FadeIn delay={500} className="mt-16 text-center">
            <Button variant="gold" size="lg" rightIcon={<ArrowRight className="w-5 h-5" />}>
              <Link to="/tailoring">Start Your Journey</Link>
            </Button>
          </FadeIn>
        </div>
      </section>

      {/* Hall of Masterpieces */}
      <section className="relative py-28 md:py-36 overflow-hidden" style={{ backgroundColor: '#F5F1EA' }}>
        {/* Subtle Texture */}
        <div
          className="absolute inset-0 opacity-[0.02] pointer-events-none"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg width='100' height='100' viewBox='0 0 100 100' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M0 0h100v100H0z' fill='none'/%3E%3Cpath d='M0 25h100M0 50h100M0 75h100M25 0v100M50 0v100M75 0v100' stroke='%23000' stroke-width='0.3'/%3E%3C/svg%3E")`,
          }}
        />

        <div className="container-custom relative">
          {/* Section Header */}
          <FadeIn className="text-center mb-20 md:mb-28">
            <span className="text-gold-600 text-xs tracking-[0.35em] uppercase mb-6 block font-light">
              SIGNATURE CREATIONS
            </span>
            <h2 className="font-display text-4xl md:text-5xl lg:text-6xl text-neutral-900 font-semibold leading-[1.15] tracking-tight mb-8">
              Hall of Masterpieces
            </h2>
            <p className="text-lg text-neutral-600 leading-relaxed max-w-3xl mx-auto font-light">
              A curated collection of exceptional garments that represent the artistry, precision, and timeless elegance of FRIPET Fashion. Each piece tells a unique story and reflects our commitment to bespoke craftsmanship.
            </p>
          </FadeIn>

          {/* Masterpiece Panels */}
          <div className="space-y-24 md:space-y-32">
            {/* Panel 1 - Image Left, Story Right */}
            <FadeIn>
              <div className="grid lg:grid-cols-2 gap-10 lg:gap-16 items-center">
                <div className="relative overflow-hidden rounded-2xl shadow-soft-xl group">
                  <img
                    src="https://images.pexels.com/photos/6647974/pexels-photo-6647974.jpeg?auto=compress&cs=tinysrgb&w=1200"
                    alt="The Diplomat - Executive Agbada Collection"
                    className="w-full aspect-[4/5] lg:aspect-[3/4] object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/20 via-transparent to-transparent" />
                </div>
                <div className="flex flex-col justify-center">
                  <span className="text-gold-600 text-xs tracking-[0.3em] uppercase mb-4 font-light">Collection</span>
                  <h3 className="font-serif text-3xl md:text-4xl text-neutral-900 font-medium mb-4">The Diplomat</h3>
                  <div className="w-16 h-px bg-gold-400 mb-6" />
                  <div className="space-y-4 text-neutral-600 font-light">
                    <p><span className="text-neutral-400">Occasion:</span> State Dinners, Diplomatic Events, Formal Receptions</p>
                    <p><span className="text-neutral-400">Fabric:</span> Premium Aso-Oke with Silk Accents</p>
                  </div>
                  <p className="mt-6 text-neutral-700 leading-relaxed font-light">
                    A commanding presence in any formal setting, The Diplomat reimagines the traditional Agbada with contemporary sophistication. Every thread speaks to heritage, every stitch to honor. This piece has graced ambassadors, dignitaries, and discerning gentlemen who understand that true style transcends trends.
                  </p>
                  <div className="mt-8">
                    <Link
                      to="/collections"
                      className="inline-flex items-center gap-2 text-gold-700 hover:text-gold-800 text-sm font-medium tracking-wide transition-colors"
                    >
                      <span>View Collection</span>
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                  </div>
                </div>
              </div>
            </FadeIn>

            {/* Panel 2 - Story Left, Image Right */}
            <FadeIn>
              <div className="grid lg:grid-cols-2 gap-10 lg:gap-16 items-center">
                <div className="flex flex-col justify-center lg:order-1">
                  <span className="text-gold-600 text-xs tracking-[0.3em] uppercase mb-4 font-light">Collection</span>
                  <h3 className="font-serif text-3xl md:text-4xl text-neutral-900 font-medium mb-4">The Heritage Bride</h3>
                  <div className="w-16 h-px bg-gold-400 mb-6" />
                  <div className="space-y-4 text-neutral-600 font-light">
                    <p><span className="text-neutral-400">Occasion:</span> Traditional Wedding Ceremonies, Engagements</p>
                    <p><span className="text-neutral-400">Fabric:</span> Handwoven Brocade with Beadwork</p>
                  </div>
                  <p className="mt-6 text-neutral-700 leading-relaxed font-light">
                    Where tradition meets romance. The Heritage Bride collection honors the sacred union of marriage through garments that have been blessed by generations of craftsmanship. Each ensemble is a canvas of love, adorned with intricate beadwork that tells the story of two families becoming one.
                  </p>
                  <div className="mt-8">
                    <Link
                      to="/collections"
                      className="inline-flex items-center gap-2 text-gold-700 hover:text-gold-800 text-sm font-medium tracking-wide transition-colors"
                    >
                      <span>View Collection</span>
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                  </div>
                </div>
                <div className="relative overflow-hidden rounded-2xl shadow-soft-xl group lg:order-2">
                  <img
                    src="https://images.pexels.com/photos/7641217/pexels-photo-7641217.jpeg?auto=compress&cs=tinysrgb&w=1200"
                    alt="The Heritage Bride Collection at FRIPET Fashion"
                    className="w-full aspect-[4/5] lg:aspect-[3/4] object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/20 via-transparent to-transparent" />
                </div>
              </div>
            </FadeIn>

            {/* Panel 3 - Image Left, Story Right */}
            <FadeIn>
              <div className="grid lg:grid-cols-2 gap-10 lg:gap-16 items-center">
                <div className="relative overflow-hidden rounded-2xl shadow-soft-xl group">
                  <img
                    src="https://images.pexels.com/photos/6945858/pexels-photo-6945858.jpeg?auto=compress&cs=tinysrgb&w=1200"
                    alt="The Executive - Contemporary African Menswear"
                    className="w-full aspect-[4/5] lg:aspect-[3/4] object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/20 via-transparent to-transparent" />
                </div>
                <div className="flex flex-col justify-center">
                  <span className="text-gold-600 text-xs tracking-[0.3em] uppercase mb-4 font-light">Collection</span>
                  <h3 className="font-serif text-3xl md:text-4xl text-neutral-900 font-medium mb-4">The Executive</h3>
                  <div className="w-16 h-px bg-gold-400 mb-6" />
                  <div className="space-y-4 text-neutral-600 font-light">
                    <p><span className="text-neutral-400">Occasion:</span> Corporate Events, Board Meetings, Business Travel</p>
                    <p><span className="text-neutral-400">Fabric:</span> Egyptian Cotton with Wool Blend</p>
                  </div>
                  <p className="mt-6 text-neutral-700 leading-relaxed font-light">
                    Power dressing, redefined for the modern African professional. The Executive collection seamlessly blends continental aesthetics with global business sensibilities. Each piece is engineered for confidence—from the perfect shoulder structure to the refined lapel, designed to command respect in every room.
                  </p>
                  <div className="mt-8">
                    <Link
                      to="/collections"
                      className="inline-flex items-center gap-2 text-gold-700 hover:text-gold-800 text-sm font-medium tracking-wide transition-colors"
                    >
                      <span>View Collection</span>
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                  </div>
                </div>
              </div>
            </FadeIn>
          </div>

          {/* Ending Statement */}
          <FadeIn className="text-center mt-24 md:mt-32">
            <p className="text-xl md:text-2xl text-neutral-800 font-serif font-light italic mb-10 leading-relaxed">
              "Every masterpiece begins with a vision. Let us create yours."
            </p>
            <Link
              to="/appointments"
              className="group inline-flex items-center justify-center gap-3 px-10 py-4 bg-neutral-900 text-white text-base font-medium tracking-wide rounded-sm border border-neutral-800 hover:bg-neutral-800 transition-all duration-500 hover:shadow-[0_0_40px_-10px_rgba(212,175,55,0.4)]"
            >
              <span>Book Your Bespoke Consultation</span>
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform duration-300" />
            </Link>
          </FadeIn>
        </div>
      </section>

      {/* Featured Products */}
      <section className="section">
        <div className="container-custom">
          <FadeIn className="text-center mb-16">
            <span className="text-gold-600 text-sm tracking-[0.3em] uppercase mb-4 block">Featured</span>
            <h2 className="font-display text-3xl md:text-4xl font-semibold text-neutral-900 mb-4">
              Curated for Excellence
            </h2>
            <p className="text-neutral-600 max-w-2xl mx-auto">
              Discover our most sought-after pieces, crafted with exceptional attention to detail.
            </p>
          </FadeIn>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {featuredProducts.slice(0, 8).map((product, index) => (
              <FadeIn key={product.id} delay={index * 50}>
                <Link to={`/product/${product.slug}`} className="group block">
                  <div className="relative overflow-hidden rounded-xl mb-4">
                    <img
                      src={product.primary_image || `https://images.pexels.com/photos/6647974/pexels-photo-6647974.jpeg?auto=compress&cs=tinysrgb&w=600`}
                      alt={product.name}
                      className="w-full aspect-[3/4] object-cover img-zoom"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                    <div className="absolute bottom-0 left-0 right-0 p-6 translate-y-full group-hover:translate-y-0 transition-transform duration-500">
                      <Button variant="gold" size="sm" className="w-full">
                        Quick View
                      </Button>
                    </div>
                    {product.compare_at_price && product.compare_at_price > product.price && (
                      <span className="absolute top-4 left-4 px-3 py-1 bg-gold-500 text-white text-xs font-semibold uppercase tracking-wider rounded">
                        Sale
                      </span>
                    )}
                  </div>
                  <h3 className="font-display text-lg font-semibold text-neutral-900 group-hover:text-gold-700 transition-colors">
                    {product.name}
                  </h3>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="font-semibold text-gold-600">
                      {formatCurrency(product.price)}
                    </span>
                    {product.compare_at_price && product.compare_at_price > product.price && (
                      <span className="text-sm text-neutral-400 line-through">
                        {formatCurrency(product.compare_at_price)}
                      </span>
                    )}
                  </div>
                </Link>
              </FadeIn>
            ))}
          </div>

          <FadeIn delay={200} className="mt-12 text-center">
            <Button variant="secondary" rightIcon={<ArrowRight className="w-5 h-5" />}>
              <Link to="/collections">Shop All</Link>
            </Button>
          </FadeIn>
        </div>
      </section>

      {/* Testimonials */}
      <section className="section-beige">
        <div className="container-custom">
          <FadeIn className="text-center mb-16">
            <span className="text-gold-600 text-sm tracking-[0.3em] uppercase mb-4 block">Testimonials</span>
            <h2 className="font-display text-3xl md:text-4xl font-semibold text-neutral-900 mb-4">
              Client Stories
            </h2>
            <p className="text-neutral-600 max-w-2xl mx-auto">
              Hear from our valued clients about their FRIPET experience.
            </p>
          </FadeIn>

          <div className="grid md:grid-cols-3 gap-8">
            {testimonials.slice(0, 3).map((testimonial, index) => (
              <FadeIn key={testimonial.id} delay={index * 100}>
                <div className="bg-white p-8 rounded-2xl shadow-soft-md hover:shadow-soft-xl transition-shadow duration-500">
                  {/* Stars */}
                  <div className="flex gap-1 mb-4">
                    {[...Array(testimonial.rating || 5)].map((_, i) => (
                      <svg key={i} className="w-5 h-5 text-gold-500" fill="currentColor" viewBox="0 0 20 20">
                        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                      </svg>
                    ))}
                  </div>

                  <blockquote className="text-neutral-600 italic mb-6 leading-relaxed">
                    "{testimonial.content}"
                  </blockquote>

                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-full bg-gradient-gold flex items-center justify-center text-white font-semibold">
                      {testimonial.client_name.charAt(0)}
                    </div>
                    <div>
                      <div className="font-semibold text-neutral-900">{testimonial.client_name}</div>
                      <div className="text-sm text-neutral-500">{testimonial.client_title}</div>
                    </div>
                  </div>
                </div>
              </FadeIn>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="relative py-24 md:py-32 overflow-hidden">
        <div className="absolute inset-0 bg-neutral-900">
          <img
            src="https://images.pexels.com/photos/6647974/pexels-photo-6647974.jpeg?auto=compress&cs=tinysrgb&w=1920"
            alt=""
            className="w-full h-full object-cover opacity-30"
          />
        </div>

        <div className="relative container-custom text-center">
          <FadeIn>
            <span className="inline-block px-4 py-2 text-gold-400 text-sm tracking-[0.3em] uppercase border border-gold-500/30 rounded-full mb-8">
              Start Your Journey
            </span>
          </FadeIn>

          <FadeIn delay={100}>
            <h2 className="font-display text-3xl md:text-5xl font-semibold text-white mb-6 max-w-3xl mx-auto">
              Ready to Create Your Perfect Piece?
            </h2>
          </FadeIn>

          <FadeIn delay={200}>
            <p className="text-neutral-300 text-lg mb-10 max-w-2xl mx-auto">
              Book a complimentary consultation with our master tailors and discover
              the FRIPET experience.
            </p>
          </FadeIn>

          <FadeIn delay={300}>
            <Button variant="gold" size="lg" rightIcon={<ArrowRight className="w-5 h-5" />}>
              <Link to="/appointments">Book Your Consultation</Link>
            </Button>
          </FadeIn>
        </div>
      </section>
    </div>
  );
}

// Collection Shelf Component
function CollectionShelf({ collection, reverse = false }: { collection: any; reverse?: boolean }) {
  return (
    <FadeIn>
      <div className={cn(
        "relative",
        reverse ? "flex-row-reverse" : ""
      )}>
        <div className="flex flex-col md:flex-row gap-8 items-center">
          {/* Main Image */}
          <div className="w-full md:w-1/2 relative group">
            <div className="overflow-hidden rounded-2xl">
              <img
                src={collection.image_url || `https://images.pexels.com/photos/6647974/pexels-photo-6647974.jpeg?auto=compress&cs=tinysrgb&w=800`}
                alt={collection.name}
                className="w-full aspect-[4/3] object-cover img-zoom"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />
            </div>
          </div>

          {/* Content */}
          <div className="w-full md:w-1/2 flex flex-col items-start">
            <span className="text-gold-600 text-sm tracking-[0.2em] uppercase mb-2">
              {collection.name}
            </span>
            <h3 className="font-display text-2xl md:text-3xl font-semibold text-neutral-900 mb-4">
              {collection.name}
            </h3>
            <p className="text-neutral-600 leading-relaxed mb-6">
              {collection.description || `Discover our exquisite ${collection.name} collection, handcrafted with precision and designed for the modern style.`}
            </p>
            <Link
              to={`/collections/${collection.slug}`}
              className="group inline-flex items-center gap-2 text-neutral-900 font-medium border-b-2 border-gold-500 pb-1 hover:border-gold-600 transition-colors"
            >
              <span>View Collection</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>
        </div>
      </div>
    </FadeIn>
  );
}
