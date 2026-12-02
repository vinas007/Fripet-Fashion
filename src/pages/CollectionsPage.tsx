import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Filter, X, ChevronDown } from 'lucide-react';
import { FadeIn } from '../components/ui/Animated';
import { Button } from '../components/ui';
import { useCollections, useProducts } from '../hooks';
import { useSeoMeta } from '../hooks/useSeoMeta';
import { formatCurrency, cn } from '../lib/utils';
import type { Collection } from '../types';

export function CollectionsPage() {
  useSeoMeta({
    title: 'Collections',
    description: 'Browse all FRIPET Fashion collections — Senator Wear, Agbada, Kaftans, Wedding, Corporate, Vintage, and more.',
    canonical: '/collections',
  });
  const { collections } = useCollections();
  const { products } = useProducts();
  const [selectedCollection, setSelectedCollection] = useState<string | null>(null);
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState({
    fabric: '',
    color: '',
    size: '',
    priceRange: '',
  });

  const filteredProducts = products.filter((product) => {
    if (selectedCollection && product.collection_id !== selectedCollection) return false;
    if (filters.fabric && !product.fabric_options?.includes(filters.fabric)) return false;
    if (filters.color && !product.color_options?.includes(filters.color)) return false;
    if (filters.size && !product.available_sizes?.includes(filters.size)) return false;
    return true;
  });

  const fabrics = [...new Set(products.flatMap((p) => p.fabric_options || []))];
  const colors = [...new Set(products.flatMap((p) => p.color_options || []))];
  const sizes = [...new Set(products.flatMap((p) => p.available_sizes || []))].sort();

  return (
    <div className="min-h-screen bg-white">
      {/* Hero Banner */}
      <section className="relative h-[40vh] md:h-[50vh] bg-neutral-900 overflow-hidden">
        <div className="absolute inset-0">
          <img
            src="https://images.pexels.com/photos/6647974/pexels-photo-6647974.jpeg?auto=compress&cs=tinysrgb&w=1920"
            alt="Collections"
            className="w-full h-full object-cover opacity-40"
            loading="lazy"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/30 to-transparent" />
        </div>

        <div className="relative container-custom h-full flex items-center">
          <FadeIn>
            <span className="text-gold-400 text-sm tracking-[0.3em] uppercase mb-4 block">Browse</span>
            <h1 className="font-display text-4xl md:text-5xl lg:text-6xl text-white font-semibold">
              Our Collections
            </h1>
          </FadeIn>
        </div>
      </section>

      {/* Collections Grid */}
      <section className="py-12 border-b border-neutral-100 bg-beige-50">
        <div className="container-custom">
          <div className="flex flex-wrap gap-4 justify-center">
            <button
              onClick={() => setSelectedCollection(null)}
              className={cn(
                "px-6 py-3 rounded-full text-sm font-medium transition-all",
                !selectedCollection
                  ? "bg-neutral-900 text-white"
                  : "bg-white text-neutral-600 hover:bg-neutral-100 border border-neutral-200"
              )}
            >
              All Collections
            </button>
            {collections.map((collection) => (
              <button
                key={collection.id}
                onClick={() => setSelectedCollection(collection.id)}
                className={cn(
                  "px-6 py-3 rounded-full text-sm font-medium transition-all",
                  selectedCollection === collection.id
                    ? "bg-neutral-900 text-white"
                    : "bg-white text-neutral-600 hover:bg-neutral-100 border border-neutral-200"
                )}
              >
                {collection.name}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Main Content */}
      <section className="section">
        <div className="container-custom">
          {/* Header */}
          <div className="flex items-center justify-between mb-8">
            <p className="text-neutral-500">
              Showing {filteredProducts.length} products
            </p>
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="flex items-center gap-2 text-neutral-600 hover:text-neutral-900 transition-colors"
            >
              <Filter className="w-4 h-4" />
              <span>Filters</span>
            </button>
          </div>

          {/* Filters Panel */}
          {showFilters && (
            <FadeIn className="mb-8 p-6 bg-beige-50 rounded-xl">
              <div className="grid md:grid-cols-4 gap-6">
                <div>
                  <label className="block text-sm font-medium text-neutral-700 mb-2">Fabric</label>
                  <select
                    value={filters.fabric}
                    onChange={(e) => setFilters({ ...filters, fabric: e.target.value })}
                    className="w-full px-4 py-2 border border-neutral-200 rounded-sm bg-white focus:outline-none focus:border-neutral-900"
                  >
                    <option value="">All Fabrics</option>
                    {fabrics.map((fabric) => (
                      <option key={fabric} value={fabric}>{fabric}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-neutral-700 mb-2">Color</label>
                  <select
                    value={filters.color}
                    onChange={(e) => setFilters({ ...filters, color: e.target.value })}
                    className="w-full px-4 py-2 border border-neutral-200 rounded-sm bg-white focus:outline-none focus:border-neutral-900"
                  >
                    <option value="">All Colors</option>
                    {colors.map((color) => (
                      <option key={color} value={color}>{color}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-neutral-700 mb-2">Size</label>
                  <select
                    value={filters.size}
                    onChange={(e) => setFilters({ ...filters, size: e.target.value })}
                    className="w-full px-4 py-2 border border-neutral-200 rounded-sm bg-white focus:outline-none focus:border-neutral-900"
                  >
                    <option value="">All Sizes</option>
                    {sizes.map((size) => (
                      <option key={size} value={size}>{size}</option>
                    ))}
                  </select>
                </div>
                <div className="flex items-end">
                  <button
                    onClick={() => setFilters({ fabric: '', color: '', size: '', priceRange: '' })}
                    className="px-4 py-2 text-neutral-600 hover:text-neutral-900 transition-colors"
                  >
                    Clear All
                  </button>
                </div>
              </div>
            </FadeIn>
          )}

          {/* Products Grid */}
          <div className="grid md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
            {filteredProducts.map((product, index) => (
              <FadeIn key={product.id} delay={index * 50}>
                <ProductCard product={product} />
              </FadeIn>
            ))}
          </div>

          {filteredProducts.length === 0 && (
            <div className="text-center py-16">
              <p className="text-neutral-500 text-lg">No products found matching your criteria.</p>
              <button
                onClick={() => {
                  setSelectedCollection(null);
                  setFilters({ fabric: '', color: '', size: '', priceRange: '' });
                }}
                className="mt-4 text-gold-600 hover:text-gold-700 underline"
              >
                Clear all filters
              </button>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

function ProductCard({ product }: { product: any }) {
  const [isHovered, setIsHovered] = useState(false);

  return (
    <Link
      to={`/product/${product.slug}`}
      className="group block"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Image */}
      <div className="relative overflow-hidden rounded-xl mb-4 aspect-[3/4] bg-neutral-100">
        <img
          src={product.primary_image || product.images?.[0] || `https://images.pexels.com/photos/6647974/pexels-photo-6647974.jpeg?auto=compress&cs=tinysrgb&w=600`}
          alt={product.name}
          className="w-full h-full object-cover img-zoom"
          loading="lazy"
        />

        {/* Overlay */}
        <div className={cn(
          "absolute inset-0 bg-black/10 transition-opacity duration-500",
          isHovered ? "opacity-100" : "opacity-0"
        )} />

        {/* Quick Actions */}
        <div className={cn(
          "absolute bottom-0 left-0 right-0 p-4 transition-all duration-500",
          isHovered ? "translate-y-0 opacity-100" : "translate-y-full opacity-0"
        )}>
          <Button variant="gold" size="md" className="w-full">
            Quick View
          </Button>
        </div>

        {/* Badge */}
        {product.compare_at_price && product.compare_at_price > product.price && (
          <span className="absolute top-4 left-4 px-3 py-1 bg-gold-500 text-white text-xs font-semibold uppercase tracking-wider rounded">
            {Math.round(((product.compare_at_price - product.price) / product.compare_at_price) * 100)}% Off
          </span>
        )}

        {product.featured && !product.compare_at_price && (
          <span className="absolute top-4 left-4 px-3 py-1 bg-neutral-900 text-white text-xs font-semibold uppercase tracking-wider rounded">
            Featured
          </span>
        )}
      </div>

      {/* Details */}
      <h3 className="font-display text-lg font-semibold text-neutral-900 group-hover:text-gold-700 transition-colors mb-1">
        {product.name}
      </h3>

      <div className="flex items-center gap-2">
        <span className="font-semibold text-gold-600">
          {formatCurrency(product.price)}
        </span>
        {product.compare_at_price && product.compare_at_price > product.price && (
          <span className="text-sm text-neutral-400 line-through">
            {formatCurrency(product.compare_at_price)}
          </span>
        )}
      </div>

      {/* Tags */}
      <div className="flex flex-wrap gap-1 mt-2">
        {(product.fabric_options || []).slice(0, 2).map((fabric: string) => (
          <span key={fabric} className="text-xs text-neutral-500 bg-neutral-100 px-2 py-0.5 rounded">
            {fabric}
          </span>
        ))}
      </div>
    </Link>
  );
}

// Collection Detail Page
export function CollectionDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const { collection, products, isLoading } = useCollection(slug || '');
  const [sortOrder, setSortOrder] = useState('featured');

  useSeoMeta({
    title: collection?.name,
    description: collection?.description || undefined,
    image: collection?.image_url || undefined,
    canonical: collection ? `/collections/${collection.slug}` : undefined,
  });

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-16 h-16 border-4 border-gold-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!collection) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-display mb-4">Collection Not Found</h1>
          <Link to="/collections" className="text-gold-600 hover:underline">
            Browse All Collections
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white">
      {/* Hero Banner */}
      <section className="relative h-[50vh] bg-neutral-900 overflow-hidden">
        <div className="absolute inset-0">
          <img
            src={collection.image_url || `https://images.pexels.com/photos/6647974/pexels-photo-6647974.jpeg?auto=compress&cs=tinysrgb&w=1920`}
            alt={collection.name}
            className="w-full h-full object-cover opacity-40"
            loading="lazy"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/30 to-transparent" />
        </div>

        <div className="absolute bottom-0 left-0 right-0 container-custom pb-16">
          <FadeIn>
            <span className="text-gold-400 text-sm tracking-[0.3em] uppercase mb-4 block">
              Collection
            </span>
            <h1 className="font-display text-4xl md:text-5xl lg:text-6xl text-white font-semibold mb-4">
              {collection.name}
            </h1>
            <p className="text-neutral-300 max-w-2xl">
              {collection.description}
            </p>
          </FadeIn>
        </div>
      </section>

      {/* Products */}
      <section className="section">
        <div className="container-custom">
          {/* Sort Options */}
          <div className="flex items-center justify-between mb-8">
            <p className="text-neutral-500">{products.length} products</p>
            <select
              value={sortOrder}
              onChange={(e) => setSortOrder(e.target.value)}
              className="px-4 py-2 border border-neutral-200 rounded-sm bg-white focus:outline-none focus:border-neutral-900"
            >
              <option value="featured">Featured</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="newest">Newest</option>
            </select>
          </div>

          {/* Products Grid */}
          <div className="grid md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
            {products.map((product, index) => (
              <FadeIn key={product.id} delay={index * 50}>
                <ProductCard product={product} />
              </FadeIn>
            ))}
          </div>

          {products.length === 0 && (
            <div className="text-center py-16">
              <p className="text-neutral-500 text-lg">No products in this collection yet.</p>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

import { useParams } from 'react-router-dom';
