import React from 'react';
import { Link } from 'react-router-dom';
import { Ruler, Calendar, Info } from 'lucide-react';
import { FadeIn } from '../components/ui/Animated';
import { Button } from '../components/ui';
import { useSeoMeta } from '../hooks/useSeoMeta';

const measurementGuide = [
  {
    name: 'Chest',
    instruction: 'Measure around the fullest part of your chest, keeping the tape level under the arms and across the shoulder blades.',
    tip: 'Wear a light shirt and stand relaxed with arms at your sides.',
  },
  {
    name: 'Waist',
    instruction: 'Measure around your natural waistline, which is the narrowest part of your torso — typically just above the belly button.',
    tip: 'Do not pull the tape too tight; leave room for one finger.',
  },
  {
    name: 'Hip',
    instruction: 'Measure around the fullest part of your hips and buttocks, keeping the tape level all the way around.',
    tip: 'Stand with your feet together for the most accurate measurement.',
  },
  {
    name: 'Shoulder',
    instruction: 'Measure from the edge of one shoulder seam, across the back of the neck, to the edge of the other shoulder seam.',
    tip: 'Wear a well-fitting shirt as a reference for where the seams sit.',
  },
  {
    name: 'Sleeve',
    instruction: 'Measure from the shoulder seam, down the outside of the arm, to the wrist bone. Keep the arm slightly bent.',
    tip: 'Bend your arm slightly at the elbow so the sleeve has enough room for movement.',
  },
  {
    name: 'Trouser Length',
    instruction: 'Measure from the top of the waistband down the outside of the leg to the desired length at the ankle.',
    tip: 'Wear the shoes you plan to pair with the trousers to get the exact break length.',
  },
  {
    name: 'Neck',
    instruction: 'Measure around the base of your neck where a collar would sit, keeping the tape snug but comfortable.',
    tip: 'Leave enough room to slide two fingers between the tape and your neck.',
  },
];

export function MeasurementGuidePage() {
  useSeoMeta({
    title: 'Measurement Guide',
    description: 'Professional measurement guide for bespoke tailoring. Learn how to measure chest, waist, hip, shoulder, sleeve, trouser length, and neck accurately.',
    canonical: '/measurement-guide',
  });

  return (
    <div className="min-h-screen bg-white">
      <section className="relative h-[35vh] bg-neutral-900 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-neutral-900 to-neutral-800" />
        <div className="relative container-custom h-full flex items-center">
          <FadeIn>
            <span className="text-gold-400 text-sm tracking-[0.3em] uppercase mb-4 block">Precision Fit</span>
            <h1 className="font-display text-4xl md:text-5xl text-white font-semibold">Measurement Guide</h1>
            <p className="text-neutral-300 mt-4 max-w-xl">Follow these professional instructions to ensure your garment fits perfectly.</p>
          </FadeIn>
        </div>
      </section>

      <section className="section">
        <div className="container-custom max-w-4xl">
          <FadeIn>
            <div className="bg-beige-50 rounded-2xl p-6 mb-12 flex items-start gap-4">
              <Info className="w-6 h-6 text-gold-600 flex-shrink-0 mt-0.5" />
              <div>
                <h3 className="font-semibold text-neutral-900 mb-2">Before You Begin</h3>
                <ul className="text-sm text-neutral-600 space-y-1">
                  <li>Use a flexible measuring tape for all measurements.</li>
                  <li>Wear light clothing or undergarments — avoid thick layers.</li>
                  <li>Stand naturally with your arms at your sides.</li>
                  <li>Keep the tape snug but not tight — you should be able to fit one finger underneath.</li>
                  <li>Have a friend help you for the most accurate results.</li>
                  <li>Take each measurement twice to confirm accuracy.</li>
                </ul>
              </div>
            </div>
          </FadeIn>

          <div className="grid gap-6">
            {measurementGuide.map((item, index) => (
              <FadeIn key={item.name} delay={index * 60}>
                <div className="flex flex-col md:flex-row gap-6 bg-white border border-neutral-100 rounded-2xl p-6 hover:shadow-soft transition-shadow">
                  <div className="flex items-start gap-4 flex-1">
                    <div className="w-12 h-12 rounded-xl bg-gold-500/10 flex items-center justify-center flex-shrink-0">
                      <span className="font-display text-lg font-semibold text-gold-700">{String(index + 1).padStart(2, '0')}</span>
                    </div>
                    <div>
                      <h3 className="font-display text-xl font-semibold text-neutral-900 mb-2">{item.name}</h3>
                      <p className="text-neutral-600 leading-relaxed">{item.instruction}</p>
                    </div>
                  </div>
                  <div className="md:w-64 md:border-l md:border-neutral-100 md:pl-6">
                    <p className="text-xs font-medium text-gold-700 uppercase tracking-wider mb-1">Pro Tip</p>
                    <p className="text-sm text-neutral-500">{item.tip}</p>
                  </div>
                </div>
              </FadeIn>
            ))}
          </div>

          <FadeIn className="mt-12">
            <div className="bg-neutral-900 rounded-2xl p-8 text-center">
              <Ruler className="w-10 h-10 text-gold-500 mx-auto mb-4" />
              <h3 className="font-display text-2xl font-semibold text-white mb-3">Want a Professional Measurement?</h3>
              <p className="text-neutral-400 max-w-lg mx-auto mb-6">Book a measurement session at our atelier and our master tailors will ensure perfect precision.</p>
              <Button variant="gold" size="lg">
                <Link to="/appointments" className="inline-flex items-center gap-2">
                  <Calendar className="w-5 h-5" />
                  Book a Measurement Session
                </Link>
              </Button>
            </div>
          </FadeIn>
        </div>
      </section>
    </div>
  );
}
