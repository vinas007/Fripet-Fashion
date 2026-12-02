import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Ruler, Save, Plus, Edit, Trash, Info } from 'lucide-react';
import { FadeIn } from '../components/ui/Animated';
import { Button, Input } from '../components/ui';
import { useAuth } from '../context';
import { supabase } from '../lib/supabase';
import type { UserMeasurement } from '../types';
import { cn } from '../lib/utils';

const measurementFields = [
  { name: 'chest', label: 'Chest', unit: 'cm', description: 'Measure around the fullest part of your chest' },
  { name: 'waist', label: 'Waist', unit: 'cm', description: 'Measure around your natural waistline' },
  { name: 'hips', label: 'Hips', unit: 'cm', description: 'Measure around the fullest part of your hips' },
  { name: 'shoulder_width', label: 'Shoulder Width', unit: 'cm', description: 'Measure from shoulder point to shoulder point' },
  { name: 'arm_length', label: 'Arm Length', unit: 'cm', description: 'Measure from shoulder to wrist' },
  { name: 'neck', label: 'Neck', unit: 'cm', description: 'Measure around the base of your neck' },
  { name: 'inseam', label: 'Inseam', unit: 'cm', description: 'Measure from crotch to ankle' },
  { name: 'back_width', label: 'Back Width', unit: 'cm', description: 'Measure across your back from armpit to armpit' },
];

export function MeasurementsPage() {
  const { user } = useAuth();
  const [measurements, setMeasurements] = useState<UserMeasurement[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    chest: '',
    waist: '',
    hips: '',
    shoulder_width: '',
    arm_length: '',
    neck: '',
    inseam: '',
    back_width: '',
    notes: '',
    is_default: false,
  });
  const [isSaving, setIsSaving] = useState(false);
  const [showGuide, setShowGuide] = useState(false);

  React.useEffect(() => {
    if (user) {
      fetchMeasurements();
    }
  }, [user]);

  const fetchMeasurements = async () => {
    try {
      const { data, error } = await supabase
        .from('user_measurements')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setMeasurements(data || []);
    } catch (error) {
      console.error('Error fetching measurements:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    setIsSaving(true);
    try {
      const data = {
        user_id: user.id,
        name: formData.name,
        chest: formData.chest ? parseFloat(formData.chest) : null,
        waist: formData.waist ? parseFloat(formData.waist) : null,
        hips: formData.hips ? parseFloat(formData.hips) : null,
        shoulder_width: formData.shoulder_width ? parseFloat(formData.shoulder_width) : null,
        arm_length: formData.arm_length ? parseFloat(formData.arm_length) : null,
        neck: formData.neck ? parseFloat(formData.neck) : null,
        inseam: formData.inseam ? parseFloat(formData.inseam) : null,
        back_width: formData.back_width ? parseFloat(formData.back_width) : null,
        notes: formData.notes || null,
        is_default: formData.is_default,
      };

      if (editingId) {
        const { error } = await supabase
          .from('user_measurements')
          .update(data)
          .eq('id', editingId);
        if (error) throw error;
      } else {
        const { error } = await supabase
          .from('user_measurements')
          .insert(data);
        if (error) throw error;
      }

      await fetchMeasurements();
      setShowForm(false);
      setEditingId(null);
      setFormData({
        name: '',
        chest: '',
        waist: '',
        hips: '',
        shoulder_width: '',
        arm_length: '',
        neck: '',
        inseam: '',
        back_width: '',
        notes: '',
        is_default: false,
      });
    } catch (error) {
      console.error('Error saving measurements:', error);
    } finally {
      setIsSaving(false);
    }
  };

  const handleEdit = (measurement: UserMeasurement) => {
    setEditingId(measurement.id);
    setFormData({
      name: measurement.name,
      chest: measurement.chest?.toString() || '',
      waist: measurement.waist?.toString() || '',
      hips: measurement.hips?.toString() || '',
      shoulder_width: measurement.shoulder_width?.toString() || '',
      arm_length: measurement.arm_length?.toString() || '',
      neck: measurement.neck?.toString() || '',
      inseam: measurement.inseam?.toString() || '',
      back_width: measurement.back_width?.toString() || '',
      notes: measurement.notes || '',
      is_default: measurement.is_default,
    });
    setShowForm(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this measurement profile?')) return;

    try {
      const { error } = await supabase
        .from('user_measurements')
        .delete()
        .eq('id', id);

      if (error) throw error;
      await fetchMeasurements();
    } catch (error) {
      console.error('Error deleting measurement:', error);
    }
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-beige-50 flex items-center justify-center px-6">
        <FadeIn>
          <div className="text-center max-w-md">
            <Ruler className="w-16 h-16 text-gold-600 mx-auto mb-6" />
            <h1 className="font-display text-3xl font-semibold text-neutral-900 mb-4">
              Sign in Required
            </h1>
            <p className="text-neutral-600 mb-8">
              Please sign in to save and manage your measurements.
            </p>
            <Button variant="gold" size="lg">
              <Link to="/auth">Sign In</Link>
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
            alt="Measurements"
            className="w-full h-full object-cover opacity-30"
          />
        </div>

        <div className="relative container-custom h-full flex items-center">
          <FadeIn>
            <span className="text-gold-400 text-sm tracking-[0.3em] uppercase mb-4 block">Precision Fit</span>
            <h1 className="font-display text-4xl md:text-5xl lg:text-6xl text-white font-semibold">
              Your Measurements
            </h1>
            <p className="text-neutral-300 mt-4 max-w-xl">
              Save your measurements for perfectly tailored garments every time.
            </p>
          </FadeIn>
        </div>
      </section>

      {/* Main Content */}
      <section className="section">
        <div className="container-custom max-w-4xl">
          {/* Actions */}
          <div className="flex items-center justify-between mb-8">
            <h2 className="font-display text-2xl font-semibold text-neutral-900">
              Saved Profiles
            </h2>
            <div className="flex gap-4">
              <Button variant="ghost" onClick={() => setShowGuide(!showGuide)}>
                <Info className="w-4 h-4 mr-2" />
                How to Measure
              </Button>
              <Button variant="primary" onClick={() => { setShowForm(true); setEditingId(null); }}>
                <Plus className="w-4 h-4 mr-2" />
                Add New
              </Button>
            </div>
          </div>

          {/* Measurement Guide */}
          {showGuide && (
            <FadeIn className="mb-8 p-6 bg-beige-50 rounded-xl">
              <h3 className="font-semibold text-neutral-900 mb-4">Measurement Guide</h3>
              <div className="grid md:grid-cols-2 gap-4 text-sm">
                <div>
                  <h4 className="font-medium text-neutral-900">Tips for Accurate Measurements</h4>
                  <ul className="mt-2 space-y-1 text-neutral-600">
                    <li>- Use a flexible measuring tape</li>
                    <li>- Measure over light clothing</li>
                    <li>- Stand naturally with arms at sides</li>
                    <li>- Keep tape snug but not tight</li>
                    <li>- Take measurements twice for accuracy</li>
                  </ul>
                </div>
                <div>
                  <h4 className="font-medium text-neutral-900">Need Help?</h4>
                  <p className="mt-2 text-neutral-600">
                    Book a professional measurement session at our atelier for the most accurate results.
                  </p>
                  <Link to="/appointments" className="inline-block mt-2 text-gold-600 hover:text-gold-700">
                    Book Appointment
                  </Link>
                </div>
              </div>
            </FadeIn>
          )}

          {/* Saved Measurements */}
          {isLoading ? (
            <div className="flex justify-center py-16">
              <div className="w-12 h-12 border-4 border-gold-500 border-t-transparent rounded-full animate-spin" />
            </div>
          ) : measurements.length > 0 ? (
            <div className="grid gap-6">
              {measurements.map((m) => (
                <FadeIn key={m.id}>
                  <div className={cn(
                    "p-6 rounded-xl border-2 transition-all",
                    m.is_default ? "border-gold-500 bg-gold-500/5" : "border-neutral-200 bg-white"
                  )}>
                    <div className="flex items-start justify-between mb-4">
                      <div>
                        <h3 className="font-semibold text-neutral-900">{m.name}</h3>
                        {m.is_default && (
                          <span className="text-xs text-gold-600 font-medium">Default Profile</span>
                        )}
                      </div>
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleEdit(m)}
                          className="p-2 text-neutral-400 hover:text-neutral-900 transition-colors"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(m.id)}
                          className="p-2 text-neutral-400 hover:text-red-500 transition-colors"
                        >
                          <Trash className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                      {m.chest && <div><span className="text-neutral-500">Chest:</span> <span className="font-medium">{m.chest} cm</span></div>}
                      {m.waist && <div><span className="text-neutral-500">Waist:</span> <span className="font-medium">{m.waist} cm</span></div>}
                      {m.hips && <div><span className="text-neutral-500">Hips:</span> <span className="font-medium">{m.hips} cm</span></div>}
                      {m.shoulder_width && <div><span className="text-neutral-500">Shoulder:</span> <span className="font-medium">{m.shoulder_width} cm</span></div>}
                      {m.arm_length && <div><span className="text-neutral-500">Arm:</span> <span className="font-medium">{m.arm_length} cm</span></div>}
                      {m.neck && <div><span className="text-neutral-500">Neck:</span> <span className="font-medium">{m.neck} cm</span></div>}
                      {m.inseam && <div><span className="text-neutral-500">Inseam:</span> <span className="font-medium">{m.inseam} cm</span></div>}
                      {m.back_width && <div><span className="text-neutral-500">Back:</span> <span className="font-medium">{m.back_width} cm</span></div>}
                    </div>

                    {m.notes && (
                      <p className="mt-4 text-sm text-neutral-600">{m.notes}</p>
                    )}
                  </div>
                </FadeIn>
              ))}
            </div>
          ) : (
            <FadeIn>
              <div className="text-center py-16 bg-beige-50 rounded-xl">
                <Ruler className="w-12 h-12 text-neutral-400 mx-auto mb-4" />
                <h3 className="font-semibold text-neutral-900 mb-2">No Saved Measurements</h3>
                <p className="text-neutral-600 mb-6">Add your measurements for perfectly tailored garments.</p>
                <Button variant="primary" onClick={() => setShowForm(true)}>
                  <Plus className="w-4 h-4 mr-2" />
                  Add Measurements
                </Button>
              </div>
            </FadeIn>
          )}

          {/* Add/Edit Form Modal */}
          {showForm && (
            <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-6 overflow-y-auto">
              <div className="bg-white rounded-2xl max-w-2xl w-full my-8 max-h-[calc(100vh-4rem)] overflow-y-auto">
                <div className="p-6 border-b border-neutral-100">
                  <h3 className="font-display text-xl font-semibold text-neutral-900">
                    {editingId ? 'Edit Profile' : 'Add New Profile'}
                  </h3>
                </div>

                <form onSubmit={handleSubmit} className="p-6 space-y-6">
                  <Input
                    label="Profile Name"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="e.g., Work Suits, Casual"
                    required
                  />

                  <div className="grid md:grid-cols-2 gap-4">
                    {measurementFields.map((field) => (
                      <Input
                        key={field.name}
                        label={`${field.label} (${field.unit})`}
                        type="number"
                        step="0.1"
                        value={formData[field.name as keyof typeof formData] as string}
                        onChange={(e) => setFormData({ ...formData, [field.name]: e.target.value })}
                        placeholder="Enter measurement"
                        helperText={field.description}
                      />
                    ))}
                  </div>

                  <div>
                    <label className="flex items-center gap-3 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={formData.is_default}
                        onChange={(e) => setFormData({ ...formData, is_default: e.target.checked })}
                        className="w-5 h-5 rounded border-neutral-300 text-gold-600 focus:ring-gold-500"
                      />
                      <span className="text-sm text-neutral-700">Set as default profile</span>
                    </label>
                  </div>

                  <div className="flex gap-4 pt-4">
                    <Button variant="ghost" type="button" onClick={() => { setShowForm(false); setEditingId(null); }}>
                      Cancel
                    </Button>
                    <Button variant="gold" type="submit" isLoading={isSaving}>
                      <Save className="w-4 h-4 mr-2" />
                      Save Profile
                    </Button>
                  </div>
                </form>
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
