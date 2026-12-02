import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { FadeIn } from '../components/ui/Animated';
import { usePublicBlogPosts, useBlogCategories } from '../hooks/useBlog';
import { useSeoMeta } from '../hooks/useSeoMeta';
import { cn } from '../lib/utils';
import { Calendar, Tag, ArrowRight, Search } from 'lucide-react';

function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString('en-NG', { month: 'long', day: 'numeric', year: 'numeric' });
}

export function BlogPage() {
  useSeoMeta({
    title: 'Journal',
    description: 'Read the FRIPET Fashion journal for style tips, tailoring insights, and fashion inspiration from our master craftsmen.',
    canonical: '/journal',
  });
  const { posts, isLoading } = usePublicBlogPosts();
  const { categories } = useBlogCategories();
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredPosts = useMemo(() => {
    return posts.filter((p) => {
      const matchesCategory = activeCategory === 'all' || p.category_id === activeCategory;
      const matchesSearch = !searchQuery || p.title.toLowerCase().includes(searchQuery.toLowerCase()) || (p.excerpt || '').toLowerCase().includes(searchQuery.toLowerCase());
      return matchesCategory && matchesSearch;
    });
  }, [posts, activeCategory, searchQuery]);

  const featuredPost = filteredPosts[0];
  const restPosts = filteredPosts.slice(1);

  return (
    <div className="min-h-screen bg-white">
      {/* Hero */}
      <section className="relative h-[35vh] bg-neutral-900 overflow-hidden">
        <div className="absolute inset-0">
          <img src="https://images.pexels.com/photos/6647974/pexels-photo-6647974.jpeg?auto=compress&cs=tinysrgb&w=1920" alt="Journal" className="w-full h-full object-cover opacity-30" loading="lazy" />
        </div>
        <div className="relative container-custom h-full flex items-center">
          <FadeIn>
            <span className="text-gold-400 text-sm tracking-[0.3em] uppercase mb-4 block">Insights & Stories</span>
            <h1 className="font-display text-4xl md:text-5xl lg:text-6xl text-white font-semibold">The Journal</h1>
            <p className="text-neutral-300 mt-4 max-w-xl">Fashion tips, style guides, and stories from the world of bespoke tailoring.</p>
          </FadeIn>
        </div>
      </section>

      {/* Search & Categories */}
      <section className="py-8 border-b border-neutral-100">
        <div className="container-custom">
          <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
            <div className="relative max-w-md w-full">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
              <input type="text" placeholder="Search articles..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-11 pr-4 py-2.5 text-sm border border-neutral-200 rounded-full focus:outline-none focus:border-neutral-400 transition-colors" />
            </div>
            <div className="flex flex-wrap gap-2">
              <button onClick={() => setActiveCategory('all')} className={cn("px-4 py-2 rounded-full text-sm font-medium transition-all", activeCategory === 'all' ? "bg-neutral-900 text-white" : "bg-beige-100 text-neutral-600 hover:bg-beige-200")}>
                All
              </button>
              {categories.map((c) => (
                <button key={c.id} onClick={() => setActiveCategory(c.id)} className={cn("px-4 py-2 rounded-full text-sm font-medium transition-all", activeCategory === c.id ? "bg-neutral-900 text-white" : "bg-beige-100 text-neutral-600 hover:bg-beige-200")}>
                  {c.name}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Articles */}
      <section className="section">
        <div className="container-custom">
          {isLoading ? (
            <div className="text-center py-20"><p className="text-neutral-400">Loading articles...</p></div>
          ) : filteredPosts.length === 0 ? (
            <div className="text-center py-20">
              <p className="text-neutral-400">No articles found.</p>
            </div>
          ) : (
            <>
              {/* Featured Post */}
              {featuredPost && (
                <FadeIn className="mb-12">
                  <Link to={`/journal/${featuredPost.slug}`} className="group block">
                    <div className="grid md:grid-cols-2 gap-8 items-center">
                      <div className="aspect-[16/10] rounded-2xl overflow-hidden bg-neutral-100">
                        {featuredPost.featured_image && <img src={featuredPost.featured_image} alt={featuredPost.title} className="w-full h-full object-cover img-zoom" loading="lazy" />}
                      </div>
                      <div>
                        {featuredPost.category_name && <span className="text-gold-700 text-sm uppercase tracking-wider font-medium">{featuredPost.category_name}</span>}
                        <h2 className="font-display text-3xl md:text-4xl font-semibold text-neutral-900 mt-3 group-hover:text-gold-700 transition-colors">{featuredPost.title}</h2>
                        <p className="text-neutral-600 mt-4 line-clamp-3">{featuredPost.excerpt || featuredPost.content.slice(0, 200)}</p>
                        <div className="flex items-center gap-4 mt-6 text-sm text-neutral-500">
                          <span>{featuredPost.author}</span>
                          <span className="flex items-center gap-1"><Calendar className="w-4 h-4" /> {formatDate(featuredPost.published_at || featuredPost.created_at)}</span>
                        </div>
                        <span className="inline-flex items-center gap-1 text-gold-700 mt-4 group-hover:gap-2 transition-all">Read Article <ArrowRight className="w-4 h-4" /></span>
                      </div>
                    </div>
                  </Link>
                </FadeIn>
              )}

              {/* Grid */}
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {restPosts.map((post, index) => (
                  <FadeIn key={post.id} delay={index * 50}>
                    <Link to={`/journal/${post.slug}`} className="group block">
                      <div className="aspect-[16/10] rounded-2xl overflow-hidden bg-neutral-100 mb-4">
                        {post.featured_image && <img src={post.featured_image} alt={post.title} className="w-full h-full object-cover img-zoom" loading="lazy" />}
                      </div>
                      {post.category_name && <span className="text-gold-700 text-xs uppercase tracking-wider font-medium">{post.category_name}</span>}
                      <h3 className="font-display text-xl font-semibold text-neutral-900 mt-2 group-hover:text-gold-700 transition-colors">{post.title}</h3>
                      <p className="text-sm text-neutral-500 mt-2 line-clamp-2">{post.excerpt || post.content.slice(0, 150)}</p>
                      <div className="flex items-center gap-3 mt-3 text-xs text-neutral-400">
                        <span className="flex items-center gap-1"><Calendar className="w-3 h-3" /> {formatDate(post.published_at || post.created_at)}</span>
                      </div>
                    </Link>
                  </FadeIn>
                ))}
              </div>
            </>
          )}
        </div>
      </section>
    </div>
  );
}
