import React, { useState } from 'react';
import { Mail, Phone, MapPin, Clock, Send, CheckCircle } from 'lucide-react';
import { FadeIn } from '../components/ui/Animated';
import { Button, Input, Textarea } from '../components/ui';
import { supabase } from '../lib/supabase';
import { sanitizeText, sanitizeEmail, sanitizePhone, truncateInput } from '../lib/validation';
import { useSeoMeta } from '../hooks/useSeoMeta';
import { siteConfig } from '../types';

const fullAddress = [
  'FRIPET Fashion',
  '4 Orange Market Road',
  'Along Keffi Road',
  'Karu LGA',
  'Nasarawa State',
  'Nigeria',
];

export function ContactPage() {
  useSeoMeta({
    title: 'Contact Us',
    description: 'Get in touch with FRIPET Fashion. Visit our atelier, call us, or send a message — we\'d love to craft something beautiful for you.',
    canonical: '/contact',
  });
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    subject: '',
    message: '',
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const newErrors: Record<string, string> = {};
    if (!formData.name) newErrors.name = 'Name is required';
    if (!formData.email) newErrors.email = 'Email is required';
    else if (!/^[^@]+@[^@]+\.[^@]+$/.test(formData.email)) newErrors.email = 'Please enter a valid email address';
    if (!formData.message) newErrors.message = 'Message is required';

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setIsSubmitting(true);
    try {
      const { error } = await supabase.from('contact_submissions').insert({
        name: truncateInput(sanitizeText(formData.name), 200),
        email: sanitizeEmail(formData.email),
        phone: formData.phone ? sanitizePhone(formData.phone) : null,
        subject: formData.subject ? truncateInput(sanitizeText(formData.subject), 300) : null,
        message: truncateInput(sanitizeText(formData.message), 5000),
      });

      if (error) throw error;

      // Send email notifications (best-effort)
      try {
        const apiUrl = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/send-email`;
        await Promise.all([
          fetch(apiUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}` },
            body: JSON.stringify({ type: 'contact_confirmation', to: formData.email, data: { name: formData.name, message: formData.message } }),
          }),
          fetch(apiUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}` },
            body: JSON.stringify({ type: 'admin_notification', to: siteConfig.email, data: { subject: 'New Contact Form Submission', type: 'contact', details: `Name: ${formData.name}\nEmail: ${formData.email}\nSubject: ${formData.subject || 'N/A'}\nMessage: ${formData.message}` } }),
          }),
        ]);
      } catch { /* best-effort */ }

      setIsSuccess(true);
      setFormData({ name: '', email: '', phone: '', subject: '', message: '' });
    } catch (error) {
      const friendlyErrors: Record<string, string> = {
        '23505': 'You may have already sent this message. Please wait a moment before sending again.',
        '42501': 'You do not have permission to send messages. Please try again or call us.',
        '23514': 'Please check your message and try again.',
      };
      const supabaseError = error as { code?: string; message?: string };
      const errorCode = supabaseError?.code || '';
      const errorDetail = friendlyErrors[errorCode] || 'Something went wrong while sending your message. Please try again or call us.';
      setErrors({ submit: errorDetail });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isSuccess) {
    return (
      <div className="min-h-screen bg-beige-50 flex items-center justify-center px-6">
        <FadeIn>
          <div className="text-center max-w-md">
            <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <CheckCircle className="w-10 h-10 text-green-600" />
            </div>
            <h1 className="font-display text-3xl font-semibold text-neutral-900 mb-4">
              Message Sent!
            </h1>
            <p className="text-neutral-600 mb-8">
              Thank you for contacting FRIPET Fashion. We'll get back to you within 24 hours.
            </p>
            <Button variant="primary" onClick={() => setIsSuccess(false)}>
              Send Another Message
            </Button>
          </div>
        </FadeIn>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white">
      {/* Hero */}
      <section className="relative h-[40vh] bg-neutral-900 overflow-hidden">
        <div className="absolute inset-0">
          <img
            src="https://images.pexels.com/photos/6647974/pexels-photo-6647974.jpeg?auto=compress&cs=tinysrgb&w=1920"
            alt="Contact Us"
            className="w-full h-full object-cover opacity-30"
          />
        </div>

        <div className="relative container-custom h-full flex items-center">
          <FadeIn>
            <span className="text-gold-400 text-sm tracking-[0.3em] uppercase mb-4 block">Get in Touch</span>
            <h1 className="font-display text-4xl md:text-5xl lg:text-6xl text-white font-semibold">
              Contact Us
            </h1>
            <p className="text-neutral-300 mt-4 max-w-xl">
              We'd love to hear from you. Reach out for inquiries, custom orders, or to schedule a visit.
            </p>
          </FadeIn>
        </div>
      </section>

      {/* Contact Content */}
      <section className="section">
        <div className="container-custom">
          <div className="grid lg:grid-cols-2 gap-16">
            {/* Left Side - Contact Info */}
            <FadeIn>
              <h2 className="font-display text-2xl font-semibold text-neutral-900 mb-8">
                Visit Our Fashion House
              </h2>

              <div className="space-y-8">
                {/* Address */}
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-full bg-neutral-900 flex items-center justify-center text-white flex-shrink-0">
                    <MapPin className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-neutral-900 mb-2">FRIPET Fashion</h3>
                    {fullAddress.map((line, index) => (
                      <p key={index} className="text-neutral-600">
                        {line}
                      </p>
                    ))}
                  </div>
                </div>

                {/* Phone */}
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-full bg-neutral-900 flex items-center justify-center text-white flex-shrink-0">
                    <Phone className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-neutral-900 mb-1">Phone</h3>
                    <a
                      href="tel:+2347061833725"
                      className="text-neutral-600 hover:text-gold-600 transition-colors text-lg"
                    >
                      {siteConfig.phone}
                    </a>
                  </div>
                </div>

                {/* Email */}
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-full bg-neutral-900 flex items-center justify-center text-white flex-shrink-0">
                    <Mail className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-neutral-900 mb-1">Email</h3>
                    <a
                      href="mailto:Info@FRIPETFashion.com.ng"
                      className="text-neutral-600 hover:text-gold-600 transition-colors"
                    >
                      {siteConfig.email}
                    </a>
                  </div>
                </div>

                {/* Business Hours */}
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-full bg-neutral-900 flex items-center justify-center text-white flex-shrink-0">
                    <Clock className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-neutral-900 mb-2">Business Hours</h3>
                    <div className="text-neutral-600 space-y-2">
                      <div className="flex justify-between max-w-xs">
                        <span>Monday - Friday</span>
                        <span className="font-medium">9:00 AM - 6:00 PM</span>
                      </div>
                      <div className="flex justify-between max-w-xs">
                        <span>Saturday</span>
                        <span className="font-medium">10:00 AM - 4:00 PM</span>
                      </div>
                      <div className="flex justify-between max-w-xs">
                        <span>Sunday</span>
                        <span className="font-medium text-red-600">Closed</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* WhatsApp Quick Contact */}
              <div className="mt-10 p-6 bg-green-50 rounded-xl border border-green-100">
                <h3 className="font-semibold text-neutral-900 mb-2">Quick Contact via WhatsApp</h3>
                <p className="text-neutral-600 text-sm mb-4">
                  Chat with a FRIPET Fashion Consultant
                </p>
                <a
                  href="https://wa.me/2347061833725"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-6 py-3 bg-green-500 text-white rounded-lg font-medium hover:bg-green-600 transition-all hover:shadow-lg"
                >
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.433-9.884 9.884-9.884 2.638.001 5.121 1.029 6.988 2.896a9.827 9.827 0 012.893 6.994c-.003 5.451-4.436 9.886-9.881 9.896m8.412-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
                  </svg>
                  Start Chat
                </a>
              </div>
            </FadeIn>

            {/* Right Side - Contact Form */}
            <FadeIn direction="right">
              <h2 className="font-display text-2xl font-semibold text-neutral-900 mb-8">
                Send a Message
              </h2>
              <form onSubmit={handleSubmit} className="space-y-6">
                <Input
                  label="Full Name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  error={errors.name}
                  required
                />

                <Input
                  label="Email Address"
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  error={errors.email}
                  required
                />

                <Input
                  label="Phone Number"
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                />

                <Input
                  label="Subject"
                  value={formData.subject}
                  onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                />

                <Textarea
                  label="Message"
                  value={formData.message}
                  onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                  error={errors.message}
                  placeholder="How can we help you?"
                  rows={6}
                  required
                />

                {errors.submit && (
                  <p className="text-red-500 text-sm">{errors.submit}</p>
                )}

                <Button
                  type="submit"
                  className="bg-neutral-900 text-white hover:bg-neutral-800 hover:shadow-xl hover:shadow-gold-500/20 transition-all"
                  size="lg"
                  isLoading={isSubmitting}
                  rightIcon={<Send className="w-5 h-5" />}
                >
                  Send Message
                </Button>
              </form>
            </FadeIn>
          </div>
        </div>
      </section>

      {/* Google Maps Placeholder */}
      <section className="section pt-0">
        <div className="container-custom">
          <FadeIn>
            <h2 className="font-display text-2xl font-semibold text-neutral-900 mb-8 text-center">
              Visit FRIPET Fashion
            </h2>

            {/* Map Placeholder */}
            <div className="relative rounded-2xl overflow-hidden bg-gradient-to-br from-neutral-100 to-beige-100 aspect-[21/9] min-h-[300px]">
              {/* Decorative elements */}
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="text-center">
                  <div className="w-16 h-16 bg-neutral-900 rounded-full flex items-center justify-center mx-auto mb-4">
                    <MapPin className="w-8 h-8 text-white" />
                  </div>
                  <p className="font-display text-xl font-semibold text-neutral-900">
                    FRIPET Fashion
                  </p>
                  <p className="text-neutral-600 mt-2 max-w-md">
                    4 Orange Market Road, Along Keffi Road, Karu LGA, Nasarawa State
                  </p>
                  <a
                    href="https://maps.google.com/?q=Orange+Market+Road+Keffi+Karu+Nasarawa+Nigeria"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-block mt-4 px-6 py-2 bg-neutral-900 text-white rounded-lg hover:bg-neutral-800 transition-colors"
                  >
                    Get Directions
                  </a>
                </div>
              </div>

              {/* Decorative pattern */}
              <div className="absolute inset-0 opacity-10">
                <svg className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
                  <defs>
                    <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
                      <path d="M 40 0 L 0 0 0 40" fill="none" stroke="currentColor" strokeWidth="1" className="text-neutral-900"/>
                    </pattern>
                  </defs>
                  <rect width="100%" height="100%" fill="url(#grid)" />
                </svg>
              </div>
            </div>
          </FadeIn>
        </div>
      </section>
    </div>
  );
}
