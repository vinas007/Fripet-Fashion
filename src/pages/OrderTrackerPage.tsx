import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, Package, Clock, CheckCircle2, Scissors, Shirt, Calendar, FileText, AlertCircle, ArrowRight } from 'lucide-react';
import { FadeIn } from '../components/ui/Animated';
import { Button } from '../components/ui';
import { supabase } from '../lib/supabase';
import { useSeoMeta } from '../hooks/useSeoMeta';
import { cn } from '../lib/utils';

const trackingSteps = [
  { key: 'pending', label: 'Order Placed', icon: Package, description: 'Your order has been received and is being reviewed.' },
  { key: 'consultation', label: 'Consultation', icon: FileText, description: 'Discussing your design preferences and requirements.' },
  { key: 'measurements', label: 'Measurements', icon: Shirt, description: 'Taking precise measurements for your perfect fit.' },
  { key: 'cutting', label: 'Cutting', icon: Scissors, description: 'Fabric is being cut to your exact specifications.' },
  { key: 'sewing', label: 'Sewing', icon: Scissors, description: 'Our master tailors are crafting your garment.' },
  { key: 'fitting', label: 'Fitting', icon: Shirt, description: 'Final fitting to ensure perfect proportions.' },
  { key: 'quality_check', label: 'Quality Check', icon: CheckCircle2, description: 'Inspecting every detail for excellence.' },
  { key: 'ready', label: 'Ready', icon: CheckCircle2, description: 'Your garment is ready for collection or delivery.' },
  { key: 'delivered', label: 'Delivered', icon: Package, description: 'Your garment has been delivered. Enjoy!' },
];

function getStepIndex(status: string): number {
  const idx = trackingSteps.findIndex((s) => s.key === status);
  return idx >= 0 ? idx : 0;
}

export function OrderTrackerPage() {
  useSeoMeta({
    title: 'Track Your Order',
    description: 'Track your FRIPET Fashion order status from consultation to delivery. Enter your order reference and phone number.',
    canonical: '/track-order',
  });

  const [orderRef, setOrderRef] = useState('');
  const [phone, setPhone] = useState('');
  const [order, setOrder] = useState<Record<string, unknown> | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searched, setSearched] = useState(false);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!orderRef.trim() || !phone.trim()) {
      setError('Please enter both your order reference and phone number.');
      return;
    }

    setIsLoading(true);
    setError(null);
    setSearched(true);

    try {
      const cleanPhone = phone.replace(/\D/g, '');
      const { data, error: supabaseError } = await supabase
        .from('orders')
        .select('*')
        .ilike('order_number', orderRef.trim())
        .ilike('customer_phone', `%${cleanPhone}%`)
        .maybeSingle();

      if (supabaseError) {
        console.error('[OrderTracker] Supabase error:', supabaseError.code, supabaseError.message);
        throw supabaseError;
      }

      if (!data) {
        setError('No order found. Please check your order reference and phone number.');
        setOrder(null);
      } else {
        setOrder(data);
      }
    } catch (err) {
      console.error('[OrderTracker] Error:', err);
      const errMsg = err instanceof Error ? err.message : 'Unable to search for your order.';
      setError(errMsg);
      setOrder(null);
    } finally {
      setIsLoading(false);
    }
  };

  const currentStep = order ? getStepIndex(order.status as string) : 0;

  return (
    <div className="min-h-screen bg-white">
      <section className="relative h-[35vh] bg-neutral-900 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-neutral-900 to-neutral-800" />
        <div className="relative container-custom h-full flex items-center">
          <FadeIn>
            <span className="text-gold-400 text-sm tracking-[0.3em] uppercase mb-4 block">Order Status</span>
            <h1 className="font-display text-4xl md:text-5xl text-white font-semibold">Track Your Order</h1>
            <p className="text-neutral-300 mt-4 max-w-xl">Follow your garment's journey from consultation to delivery.</p>
          </FadeIn>
        </div>
      </section>

      <section className="section">
        <div className="container-custom max-w-2xl">
          <FadeIn>
            <form onSubmit={handleSearch} className="bg-beige-50 rounded-2xl p-8 mb-12">
              <div className="space-y-5">
                <div>
                  <label htmlFor="orderRef" className="block text-sm font-medium text-neutral-900 mb-2">
                    Order Reference
                  </label>
                  <input
                    id="orderRef"
                    type="text"
                    value={orderRef}
                    onChange={(e) => setOrderRef(e.target.value)}
                    placeholder="e.g., FRP-2026-001"
                    className="w-full px-4 py-3 border border-neutral-200 rounded-sm bg-white focus:outline-none focus:border-neutral-900 transition-colors"
                    required
                  />
                </div>
                <div>
                  <label htmlFor="phone" className="block text-sm font-medium text-neutral-900 mb-2">
                    Phone Number
                  </label>
                  <input
                    id="phone"
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="e.g., +234 706 183 3725"
                    className="w-full px-4 py-3 border border-neutral-200 rounded-sm bg-white focus:outline-none focus:border-neutral-900 transition-colors"
                    required
                  />
                </div>
                <Button variant="gold" size="lg" type="submit" isLoading={isLoading} className="w-full">
                  <Search className="w-5 h-5 mr-2" />
                  Track Order
                </Button>
              </div>
            </form>
          </FadeIn>

          {error && (
            <FadeIn>
              <div className="bg-red-50 border border-red-200 rounded-xl p-6 text-center">
                <AlertCircle className="w-8 h-8 text-red-500 mx-auto mb-3" />
                <p className="text-red-700 font-medium">{error}</p>
              </div>
            </FadeIn>
          )}

          {order && (
            <FadeIn>
              <div className="bg-white border border-neutral-200 rounded-2xl overflow-hidden">
                <div className="bg-neutral-900 p-6 text-white">
                  <div className="flex items-center justify-between flex-wrap gap-4">
                    <div>
                      <p className="text-sm text-neutral-400">Order Reference</p>
                      <p className="font-display text-2xl font-semibold text-gold-400">{order.order_number as string}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm text-neutral-400">Current Status</p>
                      <p className="font-semibold capitalize">{(order.status as string)?.replace(/_/g, ' ')}</p>
                    </div>
                  </div>
                </div>

                <div className="p-8">
                  <h3 className="font-display text-lg font-semibold text-neutral-900 mb-6">Your Garment's Journey</h3>
                  <div className="space-y-1">
                    {trackingSteps.map((step, index) => {
                      const isComplete = index <= currentStep;
                      const isCurrent = index === currentStep;
                      const Icon = step.icon;
                      return (
                        <div key={step.key} className="flex gap-4">
                          <div className="flex flex-col items-center">
                            <div className={cn(
                              'w-10 h-10 rounded-full flex items-center justify-center transition-all flex-shrink-0',
                              isComplete ? 'bg-gold-500 text-white' : 'bg-neutral-100 text-neutral-400',
                              isCurrent && 'ring-4 ring-gold-500/20',
                            )}>
                              <Icon className="w-5 h-5" />
                            </div>
                            {index < trackingSteps.length - 1 && (
                              <div className={cn('w-0.5 h-12', isComplete ? 'bg-gold-500' : 'bg-neutral-200')} />
                            )}
                          </div>
                          <div className="pt-1.5 pb-12">
                            <p className={cn('font-medium', isComplete ? 'text-neutral-900' : 'text-neutral-400')}>
                              {step.label}
                            </p>
                            <p className="text-sm text-neutral-500 mt-0.5">{step.description}</p>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {(order.estimated_completion_date || order.tailor_notes) && (
                    <div className="mt-8 pt-8 border-t border-neutral-100 space-y-4">
                      {order.estimated_completion_date && (
                        <div className="flex items-start gap-3">
                          <Calendar className="w-5 h-5 text-gold-600 mt-0.5 flex-shrink-0" />
                          <div>
                            <p className="font-medium text-neutral-900">Estimated Completion</p>
                            <p className="text-sm text-neutral-600">
                              {new Date(order.estimated_completion_date as string).toLocaleDateString('en-GB', {
                                day: 'numeric', month: 'long', year: 'numeric',
                              })}
                            </p>
                          </div>
                        </div>
                      )}
                      {order.tailor_notes && (
                        <div className="flex items-start gap-3">
                          <FileText className="w-5 h-5 text-gold-600 mt-0.5 flex-shrink-0" />
                          <div>
                            <p className="font-medium text-neutral-900">Tailor Notes</p>
                            <p className="text-sm text-neutral-600">{order.tailor_notes as string}</p>
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  <div className="mt-8 pt-6 border-t border-neutral-100">
                    <Link to="/contact" className="inline-flex items-center gap-2 text-gold-600 hover:text-gold-700 font-medium">
                      Questions about your order? Contact us
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                  </div>
                </div>
              </div>
            </FadeIn>
          )}

          {searched && !order && !error && !isLoading && (
            <div className="text-center py-12">
              <Package className="w-12 h-12 text-neutral-300 mx-auto mb-4" />
              <p className="text-neutral-500">No order found matching your details.</p>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
