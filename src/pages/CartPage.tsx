import React from 'react';
import { Link } from 'react-router-dom';
import { Trash2, Minus, Plus, ShoppingBag, ArrowRight, Heart } from 'lucide-react';
import { FadeIn } from '../components/ui/Animated';
import { Button } from '../components/ui';
import { useCart } from '../context';
import { formatCurrency, cn } from '../lib/utils';

export function CartPage() {
  const { items, isLoading, updateItem, removeItem, total, itemCount } = useCart();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-16 h-16 border-4 border-gold-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="min-h-screen bg-beige-50 flex items-center justify-center px-6">
        <FadeIn>
          <div className="text-center max-w-md">
            <div className="w-24 h-24 bg-neutral-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <ShoppingBag className="w-12 h-12 text-neutral-400" />
            </div>
            <h1 className="font-display text-3xl font-semibold text-neutral-900 mb-4">
              Your Cart is Empty
            </h1>
            <p className="text-neutral-600 mb-8">
              Discover our exquisite collections and find your perfect piece.
            </p>
            <Button variant="gold" size="lg">
              <Link to="/collections">Browse Collections</Link>
            </Button>
          </div>
        </FadeIn>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <section className="py-12 border-b border-neutral-100 bg-beige-50">
        <div className="container-custom">
          <FadeIn>
            <h1 className="font-display text-3xl md:text-4xl font-semibold text-neutral-900">
              Shopping Cart
            </h1>
            <p className="text-neutral-500 mt-2">{itemCount} items</p>
          </FadeIn>
        </div>
      </section>

      {/* Cart Content */}
      <section className="section">
        <div className="container-custom">
          <div className="grid lg:grid-cols-3 gap-12">
            {/* Cart Items */}
            <div className="lg:col-span-2">
              <div className="space-y-6">
                {items.map((item, index) => (
                  <FadeIn key={item.id} delay={index * 50}>
                    <div className="flex gap-6 p-4 bg-white border border-neutral-100 rounded-xl">
                      {/* Image */}
                      <Link to={`/product/${item.product?.slug}`} className="flex-shrink-0">
                        <div className="w-24 h-32 rounded-lg overflow-hidden bg-neutral-100">
                          <img
                            src={item.product?.primary_image || `https://images.pexels.com/photos/6647974/pexels-photo-6647974.jpeg?auto=compress&cs=tinysrgb&w=200`}
                            alt={item.product?.name || 'Product'}
                            className="w-full h-full object-cover"
                          />
                        </div>
                      </Link>

                      {/* Details */}
                      <div className="flex-1">
                        <div className="flex justify-between">
                          <div>
                            <Link
                              to={`/product/${item.product?.slug}`}
                              className="font-display text-lg font-semibold text-neutral-900 hover:text-gold-700 transition-colors"
                            >
                              {item.product?.name}
                            </Link>
                            <div className="mt-1 space-y-1 text-sm text-neutral-500">
                              {item.fabric && <p>Fabric: {item.fabric}</p>}
                              {item.color && <p>Color: {item.color}</p>}
                              {item.size && <p>Size: {item.size}</p>}
                            </div>
                          </div>
                          <p className="font-semibold text-gold-600">
                            {formatCurrency((item.product?.price || 0) * (item.quantity || 1))}
                          </p>
                        </div>

                        <div className="flex items-center justify-between mt-4">
                          {/* Quantity */}
                          <div className="flex items-center border border-neutral-200 rounded-lg">
                            <button
                              onClick={() => updateItem(item.id, { quantity: Math.max(1, (item.quantity || 1) - 1) })}
                              className="w-10 h-10 flex items-center justify-center hover:bg-neutral-50 transition-colors"
                            >
                              <Minus className="w-4 h-4" />
                            </button>
                            <span className="w-10 text-center font-medium">{item.quantity || 1}</span>
                            <button
                              onClick={() => updateItem(item.id, { quantity: (item.quantity || 1) + 1 })}
                              className="w-10 h-10 flex items-center justify-center hover:bg-neutral-50 transition-colors"
                            >
                              <Plus className="w-4 h-4" />
                            </button>
                          </div>

                          {/* Actions */}
                          <div className="flex items-center gap-4">
                            <button className="text-neutral-400 hover:text-gold-600 transition-colors">
                              <Heart className="w-5 h-5" />
                            </button>
                            <button
                              onClick={() => removeItem(item.id)}
                              className="text-neutral-400 hover:text-red-500 transition-colors"
                            >
                              <Trash2 className="w-5 h-5" />
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </FadeIn>
                ))}
              </div>
            </div>

            {/* Order Summary */}
            <div className="lg:col-span-1">
              <FadeIn direction="right">
                <div className="sticky top-28 bg-beige-50 rounded-2xl p-8">
                  <h2 className="font-display text-xl font-semibold text-neutral-900 mb-6">
                    Order Summary
                  </h2>

                  <div className="space-y-4 border-b border-neutral-200 pb-6 mb-6">
                    <div className="flex justify-between text-neutral-600">
                      <span>Subtotal</span>
                      <span>{formatCurrency(total)}</span>
                    </div>
                    <div className="flex justify-between text-neutral-600">
                      <span>Shipping</span>
                      <span className="text-green-600">Free</span>
                    </div>
                    <div className="flex justify-between text-neutral-600">
                      <span>Tailoring</span>
                      <span>Included</span>
                    </div>
                  </div>

                  <div className="flex justify-between text-lg font-semibold text-neutral-900 mb-6">
                    <span>Total</span>
                    <span>{formatCurrency(total)}</span>
                  </div>

                  <p className="text-sm text-neutral-500 mb-6">
                    Estimated delivery: 14-21 days after ordering
                  </p>

                  <Button variant="gold" size="lg" className="w-full" rightIcon={<ArrowRight className="w-5 h-5" />}>
                    <Link to="/checkout">Proceed to Checkout</Link>
                  </Button>

                  <Link
                    to="/collections"
                    className="block text-center text-sm text-gold-600 hover:text-gold-700 mt-4"
                  >
                    Continue Shopping
                  </Link>

                  {/* Features */}
                  <div className="mt-8 pt-6 border-t border-neutral-200 space-y-3">
                    <div className="flex items-center gap-3 text-sm text-neutral-600">
                      <svg className="w-5 h-5 text-gold-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                      <span>Complimentary shipping over 200,000 NGN</span>
                    </div>
                    <div className="flex items-center gap-3 text-sm text-neutral-600">
                      <svg className="w-5 h-5 text-gold-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                      <span>Expert tailoring included</span>
                    </div>
                    <div className="flex items-center gap-3 text-sm text-neutral-600">
                      <svg className="w-5 h-5 text-gold-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                      <span>Quality guarantee</span>
                    </div>
                  </div>
                </div>
              </FadeIn>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
