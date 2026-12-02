import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { FadeIn } from '../components/ui/Animated';
import { Button } from '../components/ui';
import { useProducts, useFeaturedProducts } from '../hooks/useData';
import { useSeoMeta } from '../hooks/useSeoMeta';
import { cn } from '../lib/utils';
import { X, ChevronLeft, ChevronRight, Star, TrendingUp, Sparkles, Award } from 'lucide-react';

type Section = 'featured' | 'trending' | 'newest' | 'editors';

const sectionConfig: Record<Section, { label: string; icon: React.ElementType; description: string }> = {
  featured: { label: 'Featured', icon: Star, description: 'Handpicked designs from our collection' },
  trending: { label: 'Trending', icon: TrendingUp, description: 'What everyone is talking about' },
  newest: { label: 'Newest', icon: Sparkles, description: 'Fresh from the atelier' },
  editors: { label: "Editor's Choice", icon: Award, description: 'Curated by our master tailors' },
};

export function PortfolioPage() {
  useSeoMeta({
    title: 'Portfolio',
    description: 'Explore our portfolio of bespoke designs — every piece handcrafted with precision by FRIPET Fashion master tailors.',
    canonical: '/portfolio',
  });
  const { products: allProducts } = useProducts({ limit: 100 });
  const { featuredProducts } = useFeaturedProducts();
  const [activeSection, setActiveSection] = useState<Section>('featured');
  const [selectedItem, setSelectedItem] = useState<number | null>(null);

  const sectionProducts = useMemo(() => {
    const published = allProducts.filter((p) => p.status === 'published');
    switch (activeSection) {
      case 'featured':
        return featuredProducts.length > 0 ? featuredProducts : published.filter((p) => p.featured).slice(0, 12);
      case 'trending':
        return [...published].sort((a, b) => (b.hall_of_masterpieces ? 1 : 0) - (a.hall_of_masterpieces ? 1 : 0)).slice(0, 12);
      case 'newest':
        return [...published].sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()).slice(0, 12);
      case 'editors':
        return published.filter((p) => p.hall_of_masterpieces).length > 0
          ? published.filter((p) => p.hall_of_masterpieces)
          : published.slice(0, 12);
      default:
        return published;
    }
  }, [activeSection, allProducts, featuredProducts]);

  const handlePrev = () => {
    if (selectedItem === null) return;
    setSelectedItem(selectedItem === 0 ? sectionProducts.length - 1 : selectedItem - 1);
  };

  const handleNext = () => {
    if (selectedItem === null) return;
    setSelectedItem(selectedItem === sectionProducts.length - 1 ? 0 : selectedItem + 1);
  };

  return (
    <div className="min-h-screen bg-white">
      {/* Hero */}
      <section className="relative h-[40vh] bg-neutral-900 overflow-hidden">
        <div className="absolute inset-0">
          <img src="https://images.pexels.com/photos/6647974/pexels-photo-6647974.jpeg?auto=compress&cs=tinysrgb&w=1920" alt="Portfolio" className="w-full h-full object-cover opacity-30" loading="lazy" />
        </div>
        <div className="relative container-custom h-full flex items-center">
          <FadeIn>
            <span className="text-gold-400 text-sm tracking-[0.3em] uppercase mb-4 block">Our Work</span>
            <h1 className="font-display text-4xl md:text-5xl lg:text-6xl text-white font-semibold">Portfolio</h1>
            <p className="text-neutral-300 mt-4 max-w-xl">A showcase of our finest craftsmanship and the stories behind each piece.</p>
          </FadeIn>
        </div>
      </section>

      {/* Section Tabs */}
      <section className="py-12 border-b border-neutral-100 bg-beige-50 sticky top-0 z-30">
        <div className="container-custom">
          <div className="flex flex-wrap gap-3 justify-center">
            {(Object.keys(sectionConfig) as Section[]).map((section) => {
              const config = sectionConfig[section];
              const Icon = config.icon;
              return (
                <button key={section} onClick={() => { setActiveSection(section); setSelectedItem(null); }}
                  className={cn("flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-medium transition-all",
                    activeSection === section ? "bg-neutral-900 text-white" : "bg-white text-neutral-600 hover:bg-neutral-100 border border-neutral-200")}>
                  <Icon className="w-4 h-4" /> {config.label}
                </button>
              );
            })}
          </div>
          <p className="text-center text-sm text-neutral-500 mt-4">{sectionConfig[activeSection].description}</p>
        </div>
      </section>

      {/* Gallery */}
      <section className="section">
        <div className="container-custom">
          {sectionProducts.length === 0 ? (
            <div className="text-center py-20">
              <p className="text-neutral-400">No designs in this section yet. Check back soon.</p>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {sectionProducts.map((item, index) => (
                <FadeIn key={item.id} delay={index * 50}>
                  <div className="group relative cursor-pointer overflow-hidden rounded-2xl aspect-[4/5] bg-neutral-100" onClick={() => setSelectedItem(index)}>
                    <img src={item.primary_image || item.images?.[0] || 'https://images.pexels.com/photos/6647974/pexels-photo-6647974.jpeg?auto=compress&cs=tinysrgb&w=800'} alt={item.name} className="w-full h-full object-cover img-zoom" loading="lazy" />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                    <div className="absolute bottom-0 left-0 right-0 p-6 translate-y-4 group-hover:translate-y-0 opacity-0 group-hover:opacity-100 transition-all duration-500">
                      {item.occasion && <span className="text-gold-400 text-sm uppercase tracking-wider">{item.occasion}</span>}
                      <h3 className="text-white font-display text-xl font-semibold mt-1">{item.name}</h3>
                      {item.designer_notes && <p className="text-neutral-300 text-sm mt-1 line-clamp-2">{item.designer_notes}</p>}
                      <Link to={`/product/${item.slug}`} onClick={(e) => e.stopPropagation()} className="inline-flex items-center gap-1 text-gold-400 text-sm mt-3 hover:text-gold-300 transition-colors">
                        View Details <ChevronRight className="w-4 h-4" />
                      </Link>
                    </div>
                    {item.featured && activeSection !== 'featured' && (
                      <span className="absolute top-4 left-4 p-1.5 rounded-lg bg-gold-500/20 text-gold-400 backdrop-blur-sm"><Star className="w-3.5 h-3.5 fill-current" /></span>
                    )}
                    {item.hall_of_masterpieces && activeSection !== 'editors' && (
                      <span className="absolute top-4 right-4 p-1.5 rounded-lg bg-gold-500/20 text-gold-400 backdrop-blur-sm"><Award className="w-3.5 h-3.5" /></span>
                    )}
                  </div>
                </FadeIn>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Lightbox Modal */}
      {selectedItem !== null && sectionProducts[selectedItem] && (
        <div className="fixed inset-0 z-50 bg-black/95 flex items-center justify-center" onClick={() => setSelectedItem(null)}>
          <button className="absolute top-6 right-6 text-white hover:text-gold-400 transition-colors" onClick={() => setSelectedItem(null)}><X className="w-8 h-8" /></button>
          <button className="absolute left-6 top-1/2 -translate-y-1/2 text-white hover:text-gold-400 transition-colors" onClick={(e) => { e.stopPropagation(); handlePrev(); }}><ChevronLeft className="w-12 h-12" /></button>
          <button className="absolute right-6 top-1/2 -translate-y-1/2 text-white hover:text-gold-400 transition-colors" onClick={(e) => { e.stopPropagation(); handleNext(); }}><ChevronRight className="w-12 h-12" /></button>
          <div className="max-w-5xl w-full mx-6" onClick={(e) => e.stopPropagation()}>
            <img src={sectionProducts[selectedItem].primary_image || sectionProducts[selectedItem].images?.[0] || ''} alt={sectionProducts[selectedItem].name} className="w-full max-h-[80vh] object-contain" />
            <div className="text-center mt-6">
              {sectionProducts[selectedItem].occasion && <span className="text-gold-400 text-sm uppercase tracking-wider">{sectionProducts[selectedItem].occasion}</span>}
              <h3 className="text-white font-display text-2xl font-semibold mt-2">{sectionProducts[selectedItem].name}</h3>
              {sectionProducts[selectedItem].description && <p className="text-neutral-400 mt-2 max-w-xl mx-auto">{sectionProducts[selectedItem].description}</p>}
            </div>
          </div>
        </div>
      )}

      {/* CTA */}
      <section className="section-dark">
        <div className="container-custom text-center">
          <FadeIn>
            <h2 className="font-display text-3xl md:text-4xl font-semibold text-white mb-4">Ready to Create Your Masterpiece?</h2>
            <p className="text-neutral-400 max-w-2xl mx-auto mb-8">Let us bring your vision to life with our expert craftsmanship.</p>
            <Button variant="gold" size="lg"><Link to="/appointments">Start Your Journey</Link></Button>
          </FadeIn>
        </div>
      </section>
    </div>
  );
}
