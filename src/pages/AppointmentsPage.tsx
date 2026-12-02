import React, { useState, useRef } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, Clock, User, Mail, Phone, MessageSquare, CheckCircle, Upload, X, Image as ImageIcon, Sparkles } from 'lucide-react';
import { FadeIn } from '../components/ui/Animated';
import { Button, Input, Textarea } from '../components/ui';
import { supabase } from '../lib/supabase';
import { cn } from '../lib/utils';
import { siteConfig } from '../types';
import { uploadImage, type StorageBucket } from '../lib/storage';
import { setWhatsAppContext } from '../components/ui/WhatsAppButton';
import { sanitizeText, sanitizeEmail, sanitizePhone, truncateInput } from '../lib/validation';
import { validateImageFiles } from '../lib/uploadValidation';
import { useSeoMeta } from '../hooks/useSeoMeta';

const appointmentTypes = [
  { value: 'Consultation', label: 'Consultation', description: 'General style consultation' },
  { value: 'Measurement Session', label: 'Measurement Session', description: 'Professional body measurements' },
  { value: 'Wedding Consultation', label: 'Wedding Consultation', description: 'Bridal and groomswear planning' },
  { value: 'Custom Design Meeting', label: 'Custom Design Meeting', description: 'Discuss unique custom designs' },
];

const occasionOptions = ['Wedding', 'Traditional', 'Corporate', 'Casual', 'Luxury', 'State Function', 'Birthday', 'Anniversary', 'Other'];

const styleOptions = ['Agbada', 'Kaftan', 'Senator', 'Suit', 'Blazer', 'Dress', 'Skirt & Blouse', 'Not Sure Yet'];

const timeSlots = [
  '09:00', '09:30', '10:00', '10:30', '11:00', '11:30',
  '12:00', '13:00', '13:30', '14:00', '14:30', '15:00',
  '15:30', '16:00', '16:30', '17:00', '17:30', '18:00',
];

export function AppointmentsPage() {
  useSeoMeta({
    title: 'Book an Appointment',
    description: 'Book a consultation, measurement session, or wedding consultation with FRIPET Fashion. Your bespoke journey starts here.',
    canonical: '/appointments',
  });
  const [step, setStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [confirmationCode, setConfirmationCode] = useState('');
  const [uploadedImages, setUploadedImages] = useState<string[]>([]);
  const [imagePreviews, setImagePreviews] = useState<string[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [formData, setFormData] = useState({
    appointment_type: '',
    scheduled_date: '',
    scheduled_time: '',
    name: '',
    email: '',
    phone: '',
    occasion: '',
    preferred_style: '',
    notes: '',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validateStep = () => {
    const newErrors: Record<string, string> = {};
    if (step === 1 && !formData.appointment_type) newErrors.appointment_type = 'Please select an appointment type';
    if (step === 2) {
      if (!formData.scheduled_date) newErrors.scheduled_date = 'Please select a date';
      if (!formData.scheduled_time) newErrors.scheduled_time = 'Please select a time';
    }
    if (step === 3) {
      if (!formData.name) newErrors.name = 'Name is required';
      if (!formData.email) newErrors.email = 'Email is required';
      if (formData.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) newErrors.email = 'Please enter a valid email';
      if (!formData.phone) newErrors.phone = 'Phone number is required';
      if (formData.phone && formData.phone.replace(/\D/g, '').length < 7) newErrors.phone = 'Please enter a valid phone number (at least 7 digits)';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleNext = () => { if (validateStep()) setStep(step + 1); };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    const { valid, errors: validationErrors } = validateImageFiles(files);
    if (valid.length === 0) return;

    setIsUploading(true);
    try {
      const previews = await Promise.all(valid.map((f) => new Promise<string>((resolve) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result as string);
        reader.readAsDataURL(f);
      })));
      setImagePreviews((prev) => [...prev, ...previews]);

      const uploaded = await Promise.all(valid.map((f) => uploadImage('appointment-images' as StorageBucket, f)));
      const urls = uploaded.filter(Boolean).map((u) => u!.url);
      setUploadedImages((prev) => [...prev, ...urls]);
    } catch {
      setErrors({ submit: 'Failed to upload image. Your appointment will still be booked without it.' });
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const removeImage = (index: number) => {
    setImagePreviews((prev) => prev.filter((_, i) => i !== index));
    setUploadedImages((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async () => {
    if (!validateStep()) return;
    setIsSubmitting(true);
    try {
      const { data: { session } } = await supabase.auth.getSession();

      const insertPayload: Record<string, unknown> = {
        appointment_type: formData.appointment_type,
        scheduled_date: formData.scheduled_date,
        scheduled_time: formData.scheduled_time,
        name: truncateInput(sanitizeText(formData.name), 200),
        email: sanitizeEmail(formData.email),
        phone: sanitizePhone(formData.phone),
        occasion: formData.occasion ? truncateInput(sanitizeText(formData.occasion), 100) : null,
        preferred_style: formData.preferred_style ? truncateInput(sanitizeText(formData.preferred_style), 100) : null,
        notes: formData.notes ? truncateInput(sanitizeText(formData.notes), 2000) : null,
        status: 'pending',
      };
      if (session?.user?.id) {
        insertPayload.user_id = session.user.id;
      }

      const { data: appointmentData, error } = await supabase.from('appointments').insert(insertPayload).select('id, confirmation_code').single();

      if (error) throw error;

      const code = appointmentData?.confirmation_code || 'FRP-PENDING';

      // Save inspiration images
      if (appointmentData && uploadedImages.length > 0) {
        const { error: imgError } = await supabase.from('appointment_images').insert(
          uploadedImages.map((url, i) => ({
            appointment_id: appointmentData.id,
            url,
            display_order: i,
          }))
        );
        if (imgError) {
          // Images are best-effort; appointment itself succeeded
        }
      }

      // Send email notification (fire and forget)
      try {
        const apiUrl = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/send-email`;
        await Promise.all([
          fetch(apiUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}` },
            body: JSON.stringify({
              type: 'appointment_confirmation',
              to: formData.email,
              data: { name: formData.name, date: formData.scheduled_date, time: formData.scheduled_time, occasion: formData.occasion, preferred_style: formData.preferred_style, confirmation_code: code },
            }),
          }),
          fetch(apiUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}` },
            body: JSON.stringify({
              type: 'admin_notification',
              to: siteConfig.email,
              data: { subject: 'New Appointment Booking', type: 'appointment', details: `Name: ${formData.name}\nEmail: ${formData.email}\nPhone: ${formData.phone}\nDate: ${formData.scheduled_date}\nTime: ${formData.scheduled_time}\nType: ${formData.appointment_type}\nOccasion: ${formData.occasion || 'N/A'}\nStyle: ${formData.preferred_style || 'N/A'}\nConfirmation: ${code}` },
            }),
          }),
        ]);
      } catch {
        // Email is best-effort
      }

      setConfirmationCode(code);
      setWhatsAppContext(`Hello FRIPET Fashion! I just booked an appointment.\n\nConfirmation Code: ${code}\nName: ${formData.name}\nDate: ${formData.scheduled_date}\nTime: ${formData.scheduled_time}\nType: ${formData.appointment_type}`);
      setIsSuccess(true);
      // Reset form so stale data doesn't persist
      setFormData({ appointment_type: '', scheduled_date: '', scheduled_time: '', name: '', email: '', phone: '', occasion: '', preferred_style: '', notes: '' });
      setUploadedImages([]);
      setImagePreviews([]);
    } catch (error) {
      const friendlyErrors: Record<string, string> = {
        '23505': 'This date and time slot may already be taken. Please choose a different time.',
        '42501': 'You do not have permission to book. Please try again or contact us.',
        '23514': 'Please check your booking details and try again.',
      };
      const supabaseError = error as { code?: string; message?: string };
      const errorCode = supabaseError?.code || '';
      const errorDetail = friendlyErrors[errorCode] || 'Something went wrong while booking your appointment. Please try again or call us.';
      setErrors({ submit: errorDetail });
    } finally {
      setIsSubmitting(false);
    }
  };

  const getAvailableDates = () => {
    const dates = [];
    const today = new Date();
    for (let i = 1; i <= 30; i++) {
      const date = new Date(today);
      date.setDate(today.getDate() + i);
      if (date.getDay() !== 0) dates.push(date.toISOString().split('T')[0]);
    }
    return dates;
  };

  const availableDates = getAvailableDates();

  const whatsappNumber = siteConfig.phone.replace(/\D/g, '');
  const whatsappMessage = encodeURIComponent(
    `Hello FRIPET Fashion! I just booked an appointment.\n\nConfirmation Code: ${confirmationCode}\nName: ${formData.name}\nDate: ${formData.scheduled_date}\nTime: ${formData.scheduled_time}\nType: ${formData.appointment_type}`
  );

  if (isSuccess) {
    return (
      <div className="min-h-screen bg-beige-50 flex items-center justify-center px-6 py-20">
        <FadeIn>
          <div className="text-center max-w-md">
            <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <CheckCircle className="w-10 h-10 text-green-600" />
            </div>
            <h1 className="font-display text-3xl font-semibold text-neutral-900 mb-4">Appointment Booked!</h1>
            <p className="text-neutral-600 mb-2">
              Thank you for booking with FRIPET Fashion. A confirmation email is on its way to {formData.email}.
            </p>
            <div className="bg-white rounded-xl p-4 my-6 border border-neutral-200">
              <p className="text-xs text-neutral-500 uppercase tracking-wide mb-1">Your Confirmation Code</p>
              <p className="font-display text-2xl font-semibold text-gold-700">{confirmationCode}</p>
            </div>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <a href={`https://wa.me/${whatsappNumber}?text=${whatsappMessage}`} target="_blank" rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-green-500 text-white rounded-sm font-medium hover:bg-green-600 transition-all">
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.433-9.884 9.884-9.884 2.638.001 5.121 1.029 6.988 2.896a9.827 9.827 0 012.893 6.994c-.003 5.451-4.436 9.886-9.881 9.896m8.412-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>
                Send Confirmation on WhatsApp
              </a>
              <Button variant="primary"><Link to="/">Return Home</Link></Button>
            </div>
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
          <img src="https://images.pexels.com/photos/6647974/pexels-photo-6647974.jpeg?auto=compress&cs=tinysrgb&w=1920" alt="Book Appointment" className="w-full h-full object-cover opacity-30" />
        </div>
        <div className="relative container-custom h-full flex items-center">
          <FadeIn>
            <span className="text-gold-400 text-sm tracking-[0.3em] uppercase mb-4 block">Personal Service</span>
            <h1 className="font-display text-4xl md:text-5xl lg:text-6xl text-white font-semibold">Book an Appointment</h1>
            <p className="text-neutral-300 mt-4 max-w-xl">Schedule a consultation with our master tailors and begin your bespoke journey.</p>
          </FadeIn>
        </div>
      </section>

      {/* Booking Section */}
      <section className="section">
        <div className="container-custom max-w-3xl">
          {/* Progress Steps */}
          <div className="flex items-center justify-between mb-12">
            {['Type', 'Date & Time', 'Details'].map((label, index) => (
              <div key={label} className="flex items-center">
                <div className={cn("w-10 h-10 rounded-full flex items-center justify-center font-medium transition-colors",
                  step > index + 1 ? "bg-gold-500 text-white" : step === index + 1 ? "bg-neutral-900 text-white" : "bg-neutral-200 text-neutral-500")}>
                  {step > index + 1 ? <CheckCircle className="w-5 h-5" /> : index + 1}
                </div>
                <span className={cn("ml-3 text-sm font-medium hidden sm:block", step >= index + 1 ? "text-neutral-900" : "text-neutral-500")}>{label}</span>
              </div>
            ))}
          </div>

          {/* Step 1: Appointment Type + Occasion + Style */}
          {step === 1 && (
            <FadeIn>
              <h2 className="font-display text-2xl font-semibold text-neutral-900 mb-6">Select Appointment Type</h2>
              <div className="grid gap-4">
                {appointmentTypes.map((type) => (
                  <button key={type.value} onClick={() => setFormData({ ...formData, appointment_type: type.value })}
                    className={cn("p-6 text-left rounded-xl border-2 transition-all",
                      formData.appointment_type === type.value ? "border-gold-500 bg-gold-500/5" : "border-neutral-200 hover:border-neutral-300 bg-white")}>
                    <h3 className="font-semibold text-neutral-900">{type.label}</h3>
                    <p className="text-sm text-neutral-500 mt-1">{type.description}</p>
                  </button>
                ))}
              </div>

              {/* Occasion */}
              <div className="mt-8">
                <label className="block text-sm font-medium text-neutral-700 mb-3">Occasion (Optional)</label>
                <div className="flex flex-wrap gap-2">
                  {occasionOptions.map((occ) => (
                    <button key={occ} onClick={() => setFormData({ ...formData, occasion: formData.occasion === occ ? '' : occ })}
                      className={cn("px-4 py-2 rounded-full text-sm font-medium transition-all",
                        formData.occasion === occ ? "bg-neutral-900 text-white" : "bg-beige-100 text-neutral-600 hover:bg-beige-200")}>
                      {occ}
                    </button>
                  ))}
                </div>
              </div>

              {/* Preferred Style */}
              <div className="mt-6">
                <label className="block text-sm font-medium text-neutral-700 mb-3">Preferred Style (Optional)</label>
                <div className="flex flex-wrap gap-2">
                  {styleOptions.map((style) => (
                    <button key={style} onClick={() => setFormData({ ...formData, preferred_style: formData.preferred_style === style ? '' : style })}
                      className={cn("px-4 py-2 rounded-full text-sm font-medium transition-all",
                        formData.preferred_style === style ? "bg-gold-500 text-white" : "bg-beige-100 text-neutral-600 hover:bg-beige-200")}>
                      {style}
                    </button>
                  ))}
                </div>
              </div>

              {errors.appointment_type && <p className="text-red-500 text-sm mt-2">{errors.appointment_type}</p>}
              <Button variant="primary" size="lg" className="mt-8" onClick={handleNext}>Continue</Button>
            </FadeIn>
          )}

          {/* Step 2: Date & Time */}
          {step === 2 && (
            <FadeIn>
              <h2 className="font-display text-2xl font-semibold text-neutral-900 mb-6">Select Date & Time</h2>
              <div className="grid md:grid-cols-2 gap-8">
                <div>
                  <label className="block text-sm font-medium text-neutral-700 mb-3"><Calendar className="w-4 h-4 inline mr-2" />Select Date</label>
                  <input type="date" value={formData.scheduled_date} onChange={(e) => setFormData({ ...formData, scheduled_date: e.target.value })} min={availableDates[0]}
                    className="w-full px-4 py-3 border border-neutral-200 rounded-sm focus:outline-none focus:border-neutral-900" />
                  {errors.scheduled_date && <p className="text-red-500 text-sm mt-1">{errors.scheduled_date}</p>}
                </div>
                <div>
                  <label className="block text-sm font-medium text-neutral-700 mb-3"><Clock className="w-4 h-4 inline mr-2" />Select Time</label>
                  <div className="grid grid-cols-3 gap-2">
                    {timeSlots.map((time) => (
                      <button key={time} onClick={() => setFormData({ ...formData, scheduled_time: time })}
                        className={cn("py-2 px-3 text-sm rounded-sm transition-all",
                          formData.scheduled_time === time ? "bg-neutral-900 text-white" : "bg-beige-100 text-neutral-700 hover:bg-beige-200")}>
                        {time}
                      </button>
                    ))}
                  </div>
                  {errors.scheduled_time && <p className="text-red-500 text-sm mt-1">{errors.scheduled_time}</p>}
                </div>
              </div>
              <div className="flex gap-4 mt-8">
                <Button variant="ghost" onClick={() => setStep(1)}>Back</Button>
                <Button variant="primary" onClick={handleNext}>Continue</Button>
              </div>
            </FadeIn>
          )}

          {/* Step 3: Details + Inspiration Images */}
          {step === 3 && (
            <FadeIn>
              <h2 className="font-display text-2xl font-semibold text-neutral-900 mb-6">Your Details</h2>
              <div className="space-y-6">
                <Input label="Full Name" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} error={errors.name} leftIcon={<User className="w-5 h-5" />} />
                <Input label="Email Address" type="email" value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} error={errors.email} leftIcon={<Mail className="w-5 h-5" />} />
                <Input label="Phone Number" type="tel" value={formData.phone} onChange={(e) => setFormData({ ...formData, phone: e.target.value })} error={errors.phone} leftIcon={<Phone className="w-5 h-5" />} />
                <Textarea label="Additional Notes" value={formData.notes} onChange={(e) => setFormData({ ...formData, notes: e.target.value })} placeholder="Any specific requests or questions..." rows={4} />

                {/* Inspiration Images */}
                <div>
                  <label className="block text-sm font-medium text-neutral-700 mb-3">
                    <Sparkles className="w-4 h-4 inline mr-2" />Upload Inspiration Images (Optional)
                  </label>
                  <p className="text-sm text-neutral-500 mb-3">Share reference photos of styles you love</p>
                  {imagePreviews.length > 0 && (
                    <div className="grid grid-cols-3 sm:grid-cols-4 gap-3 mb-3">
                      {imagePreviews.map((preview, index) => (
                        <div key={index} className="relative aspect-square rounded-lg overflow-hidden bg-neutral-100 group">
                          <img src={preview} alt={`Inspiration ${index + 1}`} className="w-full h-full object-cover" />
                          <button onClick={() => removeImage(index)} className="absolute top-1 right-1 p-1 bg-black/60 rounded-full text-white hover:bg-red-500 transition-all">
                            <X className="w-3 h-3" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                  <button onClick={() => fileInputRef.current?.click()} disabled={isUploading}
                    className="w-full p-6 border-2 border-dashed border-neutral-200 rounded-xl text-center hover:border-neutral-300 hover:bg-beige-50 transition-all">
                    {isUploading ? (
                      <p className="text-sm text-neutral-500">Uploading...</p>
                    ) : (
                      <>
                        <Upload className="w-6 h-6 mx-auto text-neutral-400 mb-2" />
                        <p className="text-sm text-neutral-600">Click to upload inspiration images</p>
                        <p className="text-xs text-neutral-400 mt-1">PNG, JPG up to 5MB each</p>
                      </>
                    )}
                  </button>
                  <input ref={fileInputRef} type="file" accept="image/*" multiple onChange={handleImageUpload} className="hidden" />
                </div>

                {errors.submit && <p className="text-red-500 text-sm">{errors.submit}</p>}
              </div>
              <div className="flex gap-4 mt-8">
                <Button variant="ghost" onClick={() => setStep(2)}>Back</Button>
                <Button variant="gold" size="lg" onClick={handleSubmit} isLoading={isSubmitting}>Book Appointment</Button>
              </div>
            </FadeIn>
          )}

          {/* Working Hours */}
          <div className="mt-16 pt-12 border-t border-neutral-100">
            <h3 className="font-semibold text-neutral-900 mb-4">Working Hours</h3>
            <div className="space-y-2 text-sm text-neutral-600">
              <p>Monday - Friday: {siteConfig.hours.weekdays}</p>
              <p>Saturday: {siteConfig.hours.saturday}</p>
              <p>Sunday: Closed</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
