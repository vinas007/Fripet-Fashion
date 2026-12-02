import React from 'react';
import { Link } from 'react-router-dom';
import { Award, Users, Scissors, Heart, Target, Star } from 'lucide-react';
import { FadeIn, CountUp } from '../components/ui/Animated';
import { Button } from '../components/ui';
import { useTestimonials } from '../hooks';
import { useSeoMeta } from '../hooks/useSeoMeta';
import { siteConfig } from '../types';

const values = [
  { icon: 'quality', title: 'Excellence', description: 'We never compromise on quality, using only the finest materials and techniques.' },
  { icon: 'craft', title: 'Craftsmanship', description: 'Every stitch is a testament to our dedication to the art of tailoring.' },
  { icon: 'client', title: 'Client Focus', description: 'Your satisfaction is our priority. We listen, understand, and deliver.' },
  { icon: 'integrity', title: 'Integrity', description: 'Honest pricing, transparent processes, and ethical practices.' },
];

export function AboutPage() {
  useSeoMeta({
    title: 'About Us',
    description: 'Discover the story of FRIPET Fashion — a luxury tailoring house dedicated to bespoke craftsmanship, modern African elegance, and timeless style.',
    canonical: '/about',
  });

  const { testimonials } = useTestimonials(true);

  return (
    <div className="min-h-screen bg-white">
      {/* Hero */}
      <section className="relative h-[60vh] bg-neutral-900 overflow-hidden">
        <div className="absolute inset-0">
          <img
            src="https://images.pexels.com/photos/6289065/pexels-photo-6289065.jpeg?auto=compress&cs=tinysrgb&w=1920"
            alt="About FRIPET"
            className="w-full h-full object-cover opacity-40"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-black/30 via-transparent to-black/50" />
        </div>

        <div className="relative container-custom h-full flex items-end pb-20">
          <FadeIn>
            <span className="text-gold-400 text-sm tracking-[0.3em] uppercase mb-4 block">Our Story</span>
            <h1 className="font-display text-4xl md:text-5xl lg:text-6xl text-white font-semibold max-w-3xl">
              Crafting Excellence,<br />One Stitch at a Time
            </h1>
          </FadeIn>
        </div>
      </section>

      {/* Story Section */}
      <section className="section">
        <div className="container-custom">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <FadeIn>
              <div className="relative">
                <img
                  src="https://images.pexels.com/photos/6289065/pexels-photo-6289065.jpeg?auto=compress&cs=tinysrgb&w=800"
                  alt="Master tailor"
                  className="rounded-2xl"
                />
                <div className="absolute -bottom-8 -right-8 w-48 h-48 rounded-xl overflow-hidden border-4 border-white shadow-soft-xl">
                  <img
                    src="https://images.pexels.com/photos/3783340/pexels-photo-3783340.jpeg?auto=compress&cs=tinysrgb&w=400"
                    alt="Tailoring detail"
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>
            </FadeIn>

            <FadeIn direction="right">
              <span className="text-gold-600 text-sm tracking-[0.3em] uppercase mb-4 block">
                Since 2010
              </span>
              <h2 className="font-display text-3xl md:text-4xl font-semibold text-neutral-900 mb-6">
                A Legacy of Excellence
              </h2>
              <div className="space-y-4 text-neutral-600 leading-relaxed">
                <p>
                  FRIPET Fashion was founded with a singular vision: to bring world-class bespoke tailoring
                  to discerning clients who appreciate craftsmanship above all else. What began as a small
                  workshop has grown into a prestigious atelier, trusted by professionals, dignitaries,
                  and style-conscious individuals across Nigeria and beyond.
                </p>
                <p>
                  Our name, FRIPET, represents our commitment to FResh, Iconic, and Personalized
                  Elegance Tailoring. Every garment that leaves our atelier carries this promise—a
                  fresh perspective on classic elegance, personalized to tell your unique story.
                </p>
                <p>
                  Under the guidance of our master tailors with over 50 years of combined experience,
                  we blend traditional techniques passed down through generations with modern innovations
                  in fabric technology and design. The result? Garments that honor timeless elegance
                  while meeting contemporary demands.
                </p>
              </div>
            </FadeIn>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="py-20 bg-neutral-900">
        <div className="container-custom">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            <FadeIn>
              <CountUp end={15} suffix="+" duration={2000} className="block text-4xl md:text-5xl font-display font-semibold text-white mb-2" />
              <p className="text-neutral-400 text-sm uppercase tracking-wider">Years Experience</p>
            </FadeIn>
            <FadeIn delay={100}>
              <CountUp end={5000} suffix="+" duration={2000} className="block text-4xl md:text-5xl font-display font-semibold text-white mb-2" />
              <p className="text-neutral-400 text-sm uppercase tracking-wider">Garments Crafted</p>
            </FadeIn>
            <FadeIn delay={200}>
              <CountUp end={50} suffix="+" duration={2000} className="block text-4xl md:text-5xl font-display font-semibold text-white mb-2" />
              <p className="text-neutral-400 text-sm uppercase tracking-wider">Premium Fabrics</p>
            </FadeIn>
            <FadeIn delay={300}>
              <CountUp end={100} suffix="%" duration={2000} className="block text-4xl md:text-5xl font-display font-semibold text-white mb-2" />
              <p className="text-neutral-400 text-sm uppercase tracking-wider">Client Satisfaction</p>
            </FadeIn>
          </div>
        </div>
      </section>

      {/* Values */}
      <section className="section-beige">
        <div className="container-custom">
          <FadeIn className="text-center mb-16">
            <span className="text-gold-600 text-sm tracking-[0.3em] uppercase mb-4 block">What We Stand For</span>
            <h2 className="font-display text-3xl md:text-4xl font-semibold text-neutral-900">
              Our Core Values
            </h2>
          </FadeIn>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {values.map((value, index) => (
              <FadeIn key={value.title} delay={index * 100}>
                <div className="text-center p-8 bg-white rounded-xl shadow-soft hover:shadow-soft-lg transition-shadow">
                  <div className="w-16 h-16 rounded-full bg-gold-500/10 flex items-center justify-center mx-auto mb-6">
                    {value.icon === 'quality' && <Award className="w-8 h-8 text-gold-600" />}
                    {value.icon === 'craft' && <Scissors className="w-8 h-8 text-gold-600" />}
                    {value.icon === 'client' && <Users className="w-8 h-8 text-gold-600" />}
                    {value.icon === 'integrity' && <Heart className="w-8 h-8 text-gold-600" />}
                  </div>
                  <h3 className="font-display text-xl font-semibold text-neutral-900 mb-3">
                    {value.title}
                  </h3>
                  <p className="text-neutral-600 text-sm">
                    {value.description}
                  </p>
                </div>
              </FadeIn>
            ))}
          </div>
        </div>
      </section>

      {/* Process */}
      <section className="section">
        <div className="container-custom">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <FadeIn>
              <span className="text-gold-600 text-sm tracking-[0.3em] uppercase mb-4 block">How We Work</span>
              <h2 className="font-display text-3xl md:text-4xl font-semibold text-neutral-900 mb-6">
                The FRIPET Difference
              </h2>
              <div className="space-y-6">
                <div className="flex gap-4">
                  <div className="w-12 h-12 rounded-full bg-gold-500/10 flex items-center justify-center text-gold-600 font-semibold flex-shrink-0">
                    1
                  </div>
                  <div>
                    <h3 className="font-semibold text-neutral-900 mb-1">Personal Consultation</h3>
                    <p className="text-neutral-600 text-sm">We begin every project with a thorough consultation to understand your vision, lifestyle, and preferences.</p>
                  </div>
                </div>
                <div className="flex gap-4">
                  <div className="w-12 h-12 rounded-full bg-gold-500/10 flex items-center justify-center text-gold-600 font-semibold flex-shrink-0">
                    2
                  </div>
                  <div>
                    <h3 className="font-semibold text-neutral-900 mb-1">Precision Measurements</h3>
                    <p className="text-neutral-600 text-sm">Our master tailors take detailed measurements to create a pattern that's uniquely yours.</p>
                  </div>
                </div>
                <div className="flex gap-4">
                  <div className="w-12 h-12 rounded-full bg-gold-500/10 flex items-center justify-center text-gold-600 font-semibold flex-shrink-0">
                    3
                  </div>
                  <div>
                    <h3 className="font-semibold text-neutral-900 mb-1">Expert Construction</h3>
                    <p className="text-neutral-600 text-sm">Each garment is handcrafted with meticulous attention to detail, using time-honored techniques.</p>
                  </div>
                </div>
                <div className="flex gap-4">
                  <div className="w-12 h-12 rounded-full bg-gold-500/10 flex items-center justify-center text-gold-600 font-semibold flex-shrink-0">
                    4
                  </div>
                  <div>
                    <h3 className="font-semibold text-neutral-900 mb-1">Final Fitting</h3>
                    <p className="text-neutral-600 text-sm">We ensure perfection with a final fitting, making any adjustments needed for flawless results.</p>
                  </div>
                </div>
              </div>

              <Button variant="primary" className="mt-8">
                <Link to="/tailoring">Learn More About Our Process</Link>
              </Button>
            </FadeIn>

            <FadeIn direction="right">
              <img
                src="https://images.pexels.com/photos/6647974/pexels-photo-6647974.jpeg?auto=compress&cs=tinysrgb&w=800"
                alt="Our process"
                className="rounded-2xl"
              />
            </FadeIn>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="section-dark">
        <div className="container-custom">
          <FadeIn className="text-center mb-16">
            <span className="text-gold-500 text-sm tracking-[0.3em] uppercase mb-4 block">Client Stories</span>
            <h2 className="font-display text-3xl md:text-4xl font-semibold text-white">
              What Our Clients Say
            </h2>
          </FadeIn>

          <div className="grid md:grid-cols-3 gap-8">
            {testimonials.slice(0, 3).map((testimonial, index) => (
              <FadeIn key={testimonial.id} delay={index * 100}>
                <div className="p-8 bg-neutral-800 rounded-xl">
                  <div className="flex gap-1 mb-4">
                    {[...Array(testimonial.rating || 5)].map((_, i) => (
                      <Star key={i} className="w-5 h-5 text-gold-500 fill-current" />
                    ))}
                  </div>
                  <blockquote className="text-neutral-300 italic mb-6 leading-relaxed">
                    "{testimonial.content}"
                  </blockquote>
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-full bg-gradient-gold flex items-center justify-center text-white font-semibold">
                      {testimonial.client_name.charAt(0)}
                    </div>
                    <div>
                      <div className="font-semibold text-white">{testimonial.client_name}</div>
                      <div className="text-sm text-neutral-400">{testimonial.client_title}</div>
                    </div>
                  </div>
                </div>
              </FadeIn>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="section">
        <div className="container-custom text-center">
          <FadeIn>
            <h2 className="font-display text-3xl md:text-4xl font-semibold text-neutral-900 mb-4">
              Ready to Experience FRIPET?
            </h2>
            <p className="text-neutral-600 max-w-2xl mx-auto mb-8">
              Book a consultation and discover why discerning clients trust us with their wardrobe.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button variant="gold" size="lg">
                <Link to="/appointments">Book Consultation</Link>
              </Button>
              <Button variant="secondary" size="lg">
                <Link to="/collections">Explore Collections</Link>
              </Button>
            </div>
          </FadeIn>
        </div>
      </section>
    </div>
  );
}
