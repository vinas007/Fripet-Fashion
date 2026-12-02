import React, { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight, Heart, Share2, Truck, RotateCcw, Shield, Check, Minus, Plus, ShoppingCart, Ruler, ZoomIn, Calendar, X } from 'lucide-react';
import { FadeIn } from '../components/ui/Animated';
import { Button, Badge } from '../components/ui';
import { useProduct, useProducts } from '../hooks';
import { useCart } from '../context';
import { useSeoMeta } from '../hooks/useSeoMeta';
import { formatCurrency, cn, calculateDiscount } from '../lib/utils';

export function ProductPage() {
  const { slug } = useParams<{ slug: string }>();
  const { product, collection, similarProducts, isLoading } = useProduct(slug || '');
  const { addItem } = useCart();
  const { products } = useProducts();

  const [selectedImage, setSelectedImage] = useState(0);
  const [selectedFabric, setSelectedFabric] = useState<string>('');
  const [selectedColor, setSelectedColor] = useState<string>('');
  const [selectedSize, setSelectedSize] = useState<string>('');
  const [quantity, setQuantity] = useState(1);
  const [isAdding, setIsAdding] = useState(false);
  const [showAddedMessage, setShowAddedMessage] = useState(false);
  const [activeTab, setActiveTab] = useState('details');
  const [isZoomed, setIsZoomed] = useState(false);
  const [zoomPos, setZoomPos] = useState({ x: 50, y: 50 });
  const [showShareToast, setShowShareToast] = useState(false);

  useSeoMeta({
    title: product?.name,
    description: product?.description || product?.designer_notes || undefined,
    image: product?.primary_image || product?.images?.[0] || undefined,
    type: 'article',
    canonical: product ? `/product/${product.slug}` : undefined,
  });

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setZoomPos({ x: Math.max(0, Math.min(100, x)), y: Math.max(0, Math.min(100, y)) });
  };

  const handleShare = async () => {
    const shareUrl = window.location.href;
    const shareData = {
      title: product?.name || 'FRIPET Fashion Design',
      text: product?.description || 'Check out this beautiful design from FRIPET Fashion',
      url: shareUrl,
    };
    try {
      if (navigator.share) {
        await navigator.share(shareData);
      } else {
        await navigator.clipboard.writeText(shareUrl);
        setShowShareToast(true);
        setTimeout(() => setShowShareToast(false), 3000);
      }
    } catch {
      // user cancelled or clipboard failed
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-16 h-16 border-4 border-gold-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-display mb-4">Product Not Found</h1>
          <Link to="/collections" className="text-gold-600 hover:underline">
            Browse Collections
          </Link>
        </div>
      </div>
    );
  }

  const images = product.images?.length > 0
    ? product.images
    : [product.primary_image || 'https://images.pexels.com/photos/6647974/pexels-photo-6647974.jpeg?auto=compress&cs=tinysrgb&w=800'];

  const handleAddToCart = async () => {
    setIsAdding(true);
    try {
      await addItem(product, {
        fabric: selectedFabric || product.fabric_options?.[0],
        color: selectedColor || product.color_options?.[0],
        size: selectedSize || product.available_sizes?.[0],
        quantity,
      });
      setShowAddedMessage(true);
      setTimeout(() => setShowAddedMessage(false), 3000);
    } catch (error) {
      console.error('Error adding to cart:', error);
    } finally {
      setIsAdding(false);
    }
  };

  const discount = product.compare_at_price
    ? calculateDiscount(product.price, product.compare_at_price)
    : 0;

  return (
    <div className="min-h-screen bg-white pb-16">
      {/* Breadcrumb */}
      <div className="bg-beige-50 py-4">
        <div className="container-custom">
          <nav className="flex items-center gap-2 text-sm text-neutral-500">
            <Link to="/" className="hover:text-neutral-900 transition-colors">Home</Link>
            <ChevronRight className="w-4 h-4" />
            {collection && (
              <>
                <Link to={`/collections/${collection.slug}`} className="hover:text-neutral-900 transition-colors">
                  {collection.name}
                </Link>
                <ChevronRight className="w-4 h-4" />
              </>
            )}
            <span className="text-neutral-900">{product.name}</span>
          </nav>
        </div>
      </div>

      {/* Product Section */}
      <section className="section pt-12">
        <div className="container-custom">
          <div className="grid lg:grid-cols-2 gap-12 lg:gap-20">
            {/* Image Gallery */}
            <div className="space-y-4">
              {/* Main Image */}
              <FadeIn>
                <div
                  className="relative aspect-[3/4] rounded-2xl overflow-hidden bg-neutral-100 cursor-zoom-in"
                  onMouseEnter={() => setIsZoomed(true)}
                  onMouseLeave={() => setIsZoomed(false)}
                  onMouseMove={handleMouseMove}
                >
                  <img
                    src={images[selectedImage]}
                    alt={product.name}
                    className="w-full h-full object-cover transition-transform duration-300"
                    style={isZoomed ? { transform: `scale(2)`, transformOrigin: `${zoomPos.x}% ${zoomPos.y}%` } : undefined}
                    loading="lazy"
                  />
                  <div className="absolute top-4 right-4 p-2 bg-white/80 rounded-full pointer-events-none">
                    <ZoomIn className="w-4 h-4 text-neutral-700" />
                  </div>

                  {/* Navigation Arrows */}
                  {images.length > 1 && (
                    <>
                      <button
                        onClick={() => setSelectedImage((prev) => (prev === 0 ? images.length - 1 : prev - 1))}
                        className="absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 bg-white/90 rounded-full flex items-center justify-center hover:bg-white transition-colors shadow-soft"
                      >
                        <ChevronLeft className="w-5 h-5" />
                      </button>
                      <button
                        onClick={() => setSelectedImage((prev) => (prev === images.length - 1 ? 0 : prev + 1))}
                        className="absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 bg-white/90 rounded-full flex items-center justify-center hover:bg-white transition-colors shadow-soft"
                      >
                        <ChevronRight className="w-5 h-5" />
                      </button>
                    </>
                  )}

                  {/* Badges */}
                  <div className="absolute top-4 left-4 flex flex-col gap-2">
                    {discount > 0 && (
                      <Badge variant="gold">{discount}% Off</Badge>
                    )}
                    {product.featured && (
                      <Badge variant="dark">Featured</Badge>
                    )}
                  </div>
                </div>
              </FadeIn>

              {/* Thumbnails */}
              {images.length > 1 && (
                <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-hide">
                  {images.map((image, index) => (
                    <button
                      key={index}
                      onClick={() => setSelectedImage(index)}
                      className={cn(
                        "flex-shrink-0 w-20 h-24 rounded-lg overflow-hidden transition-all",
                        selectedImage === index
                          ? "ring-2 ring-gold-500"
                          : "opacity-70 hover:opacity-100"
                      )}
                    >
                      <img
                        src={image}
                        alt={`${product.name} ${index + 1}`}
                        className="w-full h-full object-cover"
                        loading="lazy"
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Product Info */}
            <div>
              <FadeIn direction="right">
                {/* Title */}
                {collection && (
                  <Link
                    to={`/collections/${collection.slug}`}
                    className="text-gold-600 text-sm tracking-wider uppercase hover:text-gold-700 transition-colors"
                  >
                    {collection.name}
                  </Link>
                )}
                <h1 className="font-display text-3xl md:text-4xl font-semibold text-neutral-900 mt-2 mb-4">
                  {product.name}
                </h1>

                {/* Price */}
                <div className="flex items-center gap-4 mb-6">
                  <span className="text-2xl font-semibold text-gold-600">
                    {formatCurrency(product.price)}
                  </span>
                  {product.compare_at_price && product.compare_at_price > product.price && (
                    <span className="text-lg text-neutral-400 line-through">
                      {formatCurrency(product.compare_at_price)}
                    </span>
                  )}
                </div>

                {/* Description */}
                <p className="text-neutral-600 leading-relaxed mb-8">
                  {product.description}
                </p>

                {/* Fabric Selection */}
                {product.fabric_options && product.fabric_options.length > 0 && (
                  <div className="mb-6">
                    <label className="block text-sm font-medium text-neutral-900 mb-3">
                      Fabric <span className="text-red-500">*</span>
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {product.fabric_options.map((fabric: string) => (
                        <button
                          key={fabric}
                          onClick={() => setSelectedFabric(fabric)}
                          className={cn(
                            "px-4 py-2 rounded-full text-sm font-medium transition-all",
                            selectedFabric === fabric
                              ? "bg-neutral-900 text-white"
                              : "bg-beige-100 text-neutral-700 hover:bg-beige-200"
                          )}
                        >
                          {fabric}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Color Selection */}
                {product.color_options && product.color_options.length > 0 && (
                  <div className="mb-6">
                    <label className="block text-sm font-medium text-neutral-900 mb-3">
                      Color
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {product.color_options.map((color: string) => (
                        <button
                          key={color}
                          onClick={() => setSelectedColor(color)}
                          className={cn(
                            "px-4 py-2 rounded-full text-sm font-medium border-2 transition-all",
                            selectedColor === color
                              ? "border-gold-500 bg-gold-500/10"
                              : "border-transparent bg-beige-100 hover:border-neutral-300"
                          )}
                        >
                          {color}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Size Selection */}
                {product.available_sizes && product.available_sizes.length > 0 && (
                  <div className="mb-6">
                    <div className="flex items-center justify-between mb-3">
                      <label className="text-sm font-medium text-neutral-900">Size</label>
                      <button className="text-sm text-gold-600 hover:text-gold-700 flex items-center gap-1">
                        <Ruler className="w-4 h-4" />
                        Size Guide
                      </button>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {product.available_sizes.map((size: string) => (
                        <button
                          key={size}
                          onClick={() => setSelectedSize(size)}
                          className={cn(
                            "w-12 h-12 rounded-lg font-medium transition-all",
                            selectedSize === size
                              ? "bg-neutral-900 text-white"
                              : "bg-beige-100 text-neutral-700 hover:bg-beige-200"
                          )}
                        >
                          {size}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Quantity */}
                <div className="mb-8">
                  <label className="block text-sm font-medium text-neutral-900 mb-3">Quantity</label>
                  <div className="flex items-center gap-4">
                    <div className="flex items-center border border-neutral-200 rounded-lg">
                      <button
                        onClick={() => setQuantity(Math.max(1, quantity - 1))}
                        className="w-12 h-12 flex items-center justify-center hover:bg-neutral-50 transition-colors"
                      >
                        <Minus className="w-4 h-4" />
                      </button>
                      <span className="w-12 text-center font-medium">{quantity}</span>
                      <button
                        onClick={() => setQuantity(quantity + 1)}
                        className="w-12 h-12 flex items-center justify-center hover:bg-neutral-50 transition-colors"
                      >
                        <Plus className="w-4 h-4" />
                      </button>
                    </div>
                    <span className="text-sm text-neutral-500">
                      Tailoring: {product.tailoring_duration_days || 14} days
                    </span>
                  </div>
                </div>

                {/* Add to Cart */}
                <div className="flex gap-4 mb-6">
                  <Button
                    variant="gold"
                    size="lg"
                    className="flex-1"
                    onClick={handleAddToCart}
                    isLoading={isAdding}
                    leftIcon={<ShoppingCart className="w-5 h-5" />}
                  >
                    {showAddedMessage ? 'Added to Cart!' : 'Add to Cart'}
                  </Button>
                  <button className="w-14 h-14 border border-neutral-200 rounded-lg flex items-center justify-center hover:bg-neutral-50 transition-colors">
                    <Heart className="w-5 h-5 text-neutral-600" />
                  </button>
                  <button className="w-14 h-14 border border-neutral-200 rounded-lg flex items-center justify-center hover:bg-neutral-50 transition-colors" aria-label="Share">
                    <Share2 className="w-5 h-5 text-neutral-600" onClick={handleShare} />
                  </button>
                </div>

                {/* Share Toast */}
                {showShareToast && (
                  <div className="fixed bottom-8 left-1/2 -translate-x-1/2 z-50 bg-neutral-900 text-white px-6 py-3 rounded-lg text-sm font-medium shadow-lg">
                    Link copied to clipboard!
                  </div>
                )}

                {/* Book Consultation */}
                <a href="/appointments" className="block">
                  <Button variant="secondary" size="lg" className="w-full mb-8">
                    <Calendar className="w-5 h-5 mr-2" />
                    Book a Consultation
                  </Button>
                </a>

                {/* Features */}
                <div className="grid grid-cols-3 gap-4 py-6 border-t border-neutral-100">
                  <div className="text-center">
                    <Truck className="w-6 h-6 mx-auto mb-2 text-gold-600" />
                    <span className="text-xs text-neutral-600 block">Free Shipping</span>
                  </div>
                  <div className="text-center">
                    <RotateCcw className="w-6 h-6 mx-auto mb-2 text-gold-600" />
                    <span className="text-xs text-neutral-600 block">Easy Returns</span>
                  </div>
                  <div className="text-center">
                    <Shield className="w-6 h-6 mx-auto mb-2 text-gold-600" />
                    <span className="text-xs text-neutral-600 block">Quality Guarantee</span>
                  </div>
                </div>
              </FadeIn>
            </div>
          </div>

          {/* Tabs */}
          <div className="mt-16 border-t border-neutral-100 pt-12">
            {/* Tab Headers */}
            <div className="flex gap-8 border-b border-neutral-100">
              {['details', 'care', 'reviews'].map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={cn(
                    "pb-4 text-sm font-medium uppercase tracking-wider transition-colors border-b-2 -mb-px",
                    activeTab === tab
                      ? "border-gold-500 text-neutral-900"
                      : "border-transparent text-neutral-500 hover:text-neutral-900"
                  )}
                >
                  {tab === 'details' ? 'Product Details' : tab === 'care' ? 'Care Instructions' : 'Reviews'}
                </button>
              ))}
            </div>

            {/* Tab Content */}
            <div className="py-8">
              {activeTab === 'details' && (
                <div className="grid md:grid-cols-2 gap-8">
                  <div>
                    <h3 className="font-semibold text-neutral-900 mb-4">Specifications</h3>
                    <dl className="space-y-3">
                      <div className="flex justify-between py-2 border-b border-neutral-100">
                        <dt className="text-neutral-500">Fabric Options</dt>
                        <dd className="text-neutral-900">{product.fabric_options?.join(', ')}</dd>
                      </div>
                      <div className="flex justify-between py-2 border-b border-neutral-100">
                        <dt className="text-neutral-500">Available Colors</dt>
                        <dd className="text-neutral-900">{product.color_options?.join(', ')}</dd>
                      </div>
                      <div className="flex justify-between py-2 border-b border-neutral-100">
                        <dt className="text-neutral-500">Sizes</dt>
                        <dd className="text-neutral-900">{product.available_sizes?.join(', ')}</dd>
                      </div>
                      <div className="flex justify-between py-2 border-b border-neutral-100">
                        <dt className="text-neutral-500">Tailoring Time</dt>
                        <dd className="text-neutral-900">{product.tailoring_duration_days || 14} Days</dd>
                      </div>
                    </dl>
                  </div>
                  <div>
                    <h3 className="font-semibold text-neutral-900 mb-4">Description</h3>
                    <p className="text-neutral-600 leading-relaxed">
                      {product.description || 'This exquisite piece from our ' + (collection?.name || 'collection') + ' is handcrafted with precision and care. Each garment is made to order using premium materials and traditional tailoring techniques perfected over generations.'}
                    </p>
                  </div>
                </div>
              )}

              {activeTab === 'care' && (
                <div className="max-w-2xl">
                  <h3 className="font-semibold text-neutral-900 mb-4">Care Instructions</h3>
                  <p className="text-neutral-600 leading-relaxed mb-4">
                    {product.care_instructions || 'To ensure your garment maintains its quality and appearance, we recommend following these care guidelines:'}
                  </p>
                  <ul className="space-y-2 text-neutral-600">
                    <li className="flex items-start gap-2">
                      <Check className="w-5 h-5 text-gold-600 mt-0.5 flex-shrink-0" />
                      Dry clean recommended for best results
                    </li>
                    <li className="flex items-start gap-2">
                      <Check className="w-5 h-5 text-gold-600 mt-0.5 flex-shrink-0" />
                      Store on padded hangers to maintain shape
                    </li>
                    <li className="flex items-start gap-2">
                      <Check className="w-5 h-5 text-gold-600 mt-0.5 flex-shrink-0" />
                      Avoid direct sunlight for prolonged periods
                    </li>
                    <li className="flex items-start gap-2">
                      <Check className="w-5 h-5 text-gold-600 mt-0.5 flex-shrink-0" />
                      Steam to remove wrinkles
                    </li>
                  </ul>
                </div>
              )}

              {activeTab === 'reviews' && (
                <div className="text-center py-8">
                  <p className="text-neutral-500">Reviews coming soon!</p>
                </div>
              )}
            </div>
          </div>

          {/* Similar Products */}
          {similarProducts.length > 0 && (
            <div className="mt-16 border-t border-neutral-100 pt-12">
              <h2 className="font-display text-2xl font-semibold text-neutral-900 mb-8">
                You May Also Like
              </h2>
              <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
                {similarProducts.slice(0, 4).map((relatedProduct) => (
                  <Link
                    key={relatedProduct.id}
                    to={`/product/${relatedProduct.slug}`}
                    className="group block"
                  >
                    <div className="relative overflow-hidden rounded-xl mb-4 aspect-[3/4] bg-neutral-100">
                      <img
                        src={relatedProduct.primary_image || `https://images.pexels.com/photos/6647974/pexels-photo-6647974.jpeg?auto=compress&cs=tinysrgb&w=600`}
                        alt={relatedProduct.name}
                        className="w-full h-full object-cover img-zoom"
                      />
                    </div>
                    <h3 className="font-display text-lg font-semibold text-neutral-900 group-hover:text-gold-700 transition-colors">
                      {relatedProduct.name}
                    </h3>
                    <span className="font-semibold text-gold-600">
                      {formatCurrency(relatedProduct.price)}
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
