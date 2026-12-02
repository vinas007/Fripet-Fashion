import React from 'react';
import { Link } from 'react-router-dom';
import { Instagram, Facebook, Twitter, Mail, Phone, MapPin, ArrowUpRight, Clock, MessageCircle } from 'lucide-react';
import { siteConfig } from '../../types';

const footerLinks = {
  collections: [
    { name: 'Senator Wear', href: '/collections/senator-wear' },
    { name: 'Agbada', href: '/collections/agbada' },
    { name: 'Kaftan', href: '/collections/kaftan' },
    { name: 'Suits', href: '/collections/suits' },
    { name: 'Wedding Collection', href: '/collections/wedding' },
  ],
  services: [
    { name: 'Bespoke Tailoring', href: '/tailoring' },
    { name: 'Measurements', href: '/measurements' },
    { name: 'Measurement Guide', href: '/measurement-guide' },
    { name: 'Appointments', href: '/appointments' },
    { name: 'Fabric Library', href: '/fabrics' },
    { name: 'Portfolio', href: '/portfolio' },
    { name: 'Journal', href: '/journal' },
    { name: 'Track Order', href: '/track-order' },
  ],
  company: [
    { name: 'About Us', href: '/about' },
    { name: 'Our Process', href: '/process' },
    { name: 'Testimonials', href: '/testimonials' },
    { name: 'Contact', href: '/contact' },
    { name: 'FAQs', href: '/faq' },
  ],
  legal: [
    { name: 'Privacy Policy', href: '/privacy' },
    { name: 'Terms of Service', href: '/terms' },
    { name: 'Shipping Policy', href: '/shipping' },
    { name: 'Returns', href: '/returns' },
  ],
};

const addressLines = [
  'FRIPET Fashion',
  '4 Orange Market Road',
  'Along Keffi Road',
  'Karu LGA',
  'Nasarawa State',
  'Nigeria',
];

export function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-neutral-900 text-white">
      {/* Newsletter Section */}
      <div className="border-b border-neutral-800">
        <div className="container-custom py-16">
          <div className="max-w-2xl mx-auto text-center">
            <h3 className="font-display text-2xl font-semibold mb-4">
              Join the FRIPET Family
            </h3>
            <p className="text-neutral-400 mb-6">
              Subscribe for exclusive access to new collections, style guides, and special offers.
            </p>
            <form className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto">
              <input
                type="email"
                placeholder="Enter your email"
                className="flex-1 px-4 py-3 bg-neutral-800 border border-neutral-700 rounded-sm text-white placeholder:text-neutral-500 focus:outline-none focus:border-gold-500 transition-colors"
              />
              <button
                type="submit"
                className="px-6 py-3 bg-gradient-gold text-white font-medium rounded-sm hover:shadow-glow transition-all"
              >
                Subscribe
              </button>
            </form>
          </div>
        </div>
      </div>

      {/* Main Footer */}
      <div className="container-custom py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-12 lg:gap-8">
          {/* Brand Column */}
          <div className="lg:col-span-2">
            <Link to="/" className="inline-block mb-6">
              <span className="font-display text-2xl font-semibold">FRIPET</span>
              <span className="text-sm font-light tracking-[0.3em] ml-1">Fashion</span>
            </Link>
            <p className="text-neutral-400 mb-6 max-w-sm">
              {siteConfig.tagline} We create custom garments that reflect your personality, confidence, and lifestyle.
            </p>
            <div className="flex items-center gap-4">
              <a
                href={siteConfig.social.instagram}
                target="_blank"
                rel="noopener noreferrer"
                className="p-2 text-neutral-400 hover:text-white transition-colors"
              >
                <Instagram className="w-5 h-5" />
              </a>
              <a
                href={siteConfig.social.facebook}
                target="_blank"
                rel="noopener noreferrer"
                className="p-2 text-neutral-400 hover:text-white transition-colors"
              >
                <Facebook className="w-5 h-5" />
              </a>
              <a
                href={siteConfig.social.twitter}
                target="_blank"
                rel="noopener noreferrer"
                className="p-2 text-neutral-400 hover:text-white transition-colors"
              >
                <Twitter className="w-5 h-5" />
              </a>
              <a
                href={`https://wa.me/2347061833725?text=${encodeURIComponent('Hello FRIPET Fashion,\nI would like to make an enquiry about a custom outfit.')}`}
                target="_blank"
                rel="noopener noreferrer"
                className="p-2 text-neutral-400 hover:text-white transition-colors"
                aria-label="WhatsApp"
              >
                <MessageCircle className="w-5 h-5" />
              </a>
            </div>
          </div>

          {/* Collections */}
          <div>
            <h4 className="text-sm font-semibold tracking-wider uppercase mb-6 text-gold-500">
              Collections
            </h4>
            <ul className="space-y-3">
              {footerLinks.collections.map((link) => (
                <li key={link.name}>
                  <Link
                    to={link.href}
                    className="text-neutral-400 hover:text-white transition-colors"
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Services */}
          <div>
            <h4 className="text-sm font-semibold tracking-wider uppercase mb-6 text-gold-500">
              Services
            </h4>
            <ul className="space-y-3">
              {footerLinks.services.map((link) => (
                <li key={link.name}>
                  <Link
                    to={link.href}
                    className="text-neutral-400 hover:text-white transition-colors"
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="text-sm font-semibold tracking-wider uppercase mb-6 text-gold-500">
              Contact
            </h4>
            <ul className="space-y-4">
              <li>
                <a
                  href="tel:+2347061833725"
                  className="flex items-center gap-3 text-neutral-400 hover:text-white transition-colors"
                >
                  <Phone className="w-4 h-4" />
                  +234 706 183 3725
                </a>
              </li>
              <li>
                <a
                  href="mailto:Info@FRIPETFashion.com.ng"
                  className="flex items-center gap-3 text-neutral-400 hover:text-white transition-colors"
                >
                  <Mail className="w-4 h-4" />
                  Info@FRIPETFashion.com.ng
                </a>
              </li>
              <li className="flex items-start gap-3 text-neutral-400">
                <MapPin className="w-4 h-4 mt-0.5 flex-shrink-0" />
                <div className="space-y-0.5">
                  {addressLines.map((line, index) => (
                    <p key={index} className="text-sm">{line}</p>
                  ))}
                </div>
              </li>
              <li className="flex items-start gap-3 text-neutral-400">
                <Clock className="w-4 h-4 mt-0.5 flex-shrink-0" />
                <div className="space-y-0.5">
                  <p className="text-sm">Mon – Fri: {siteConfig.hours.weekdays}</p>
                  <p className="text-sm">Saturday: {siteConfig.hours.saturday}</p>
                  <p className="text-sm">Sunday: {siteConfig.hours.sunday}</p>
                </div>
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="border-t border-neutral-800">
        <div className="container-custom py-6">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <p className="text-neutral-500 text-sm">
              {currentYear} {siteConfig.brandName}. All rights reserved.
            </p>
            <div className="flex items-center gap-6 flex-wrap justify-center">
              {footerLinks.legal.map((link) => (
                <Link
                  key={link.name}
                  to={link.href}
                  className="text-sm text-neutral-500 hover:text-white transition-colors"
                >
                  {link.name}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
