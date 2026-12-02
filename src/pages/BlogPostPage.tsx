import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { FadeIn } from '../components/ui/Animated';
import { useBlogPost } from '../hooks/useBlog';
import { Button } from '../components/ui';
import { useSeoMeta } from '../hooks/useSeoMeta';
import { Calendar, Tag, ArrowLeft, ArrowRight } from 'lucide-react';

function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString('en-NG', { month: 'long', day: 'numeric', year: 'numeric' });
}

export function BlogPostPage() {
  const { slug } = useParams<{ slug: string }>();
  const { post, isLoading } = useBlogPost(slug);

  useSeoMeta({
    title: post?.title,
    description: post?.excerpt || undefined,
    image: post?.featured_image || undefined,
    type: 'article',
    canonical: post ? `/journal/${post.slug}` : undefined,
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <p className="text-neutral-400">Loading article...</p>
      </div>
    );
  }

  if (!post) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-center">
          <h1 className="font-display text-3xl font-semibold text-neutral-900 mb-4">Article Not Found</h1>
          <Button variant="primary"><Link to="/journal">Back to Journal</Link></Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white">
      {/* Hero */}
      <section className="relative h-[50vh] bg-neutral-900 overflow-hidden">
        <div className="absolute inset-0">
          {post.featured_image && <img src={post.featured_image} alt={post.title} className="w-full h-full object-cover opacity-40" loading="lazy" />}
        </div>
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
        <div className="relative container-custom h-full flex items-end pb-12">
          <FadeIn>
            {post.category_name && <span className="text-gold-400 text-sm uppercase tracking-wider font-medium">{post.category_name}</span>}
            <h1 className="font-display text-3xl md:text-5xl text-white font-semibold mt-3 max-w-3xl">{post.title}</h1>
            <div className="flex items-center gap-4 mt-6 text-sm text-neutral-300">
              <span>{post.author}</span>
              <span className="flex items-center gap-1"><Calendar className="w-4 h-4" /> {formatDate(post.published_at || post.created_at)}</span>
            </div>
          </FadeIn>
        </div>
      </section>

      {/* Article Content */}
      <article className="section">
        <div className="container-custom max-w-3xl">
          <Link to="/journal" className="inline-flex items-center gap-2 text-sm text-neutral-500 hover:text-neutral-900 transition-colors mb-8">
            <ArrowLeft className="w-4 h-4" /> Back to Journal
          </Link>

          {post.excerpt && <p className="text-xl text-neutral-600 font-light leading-relaxed mb-8 italic">{post.excerpt}</p>}

          <div className="prose prose-lg max-w-none">
            {post.content.split('\n').map((paragraph, i) => {
              if (!paragraph.trim()) return null;
              if (paragraph.startsWith('# ')) return <h2 key={i} className="font-display text-2xl font-semibold text-neutral-900 mt-8 mb-4">{paragraph.slice(2)}</h2>;
              if (paragraph.startsWith('## ')) return <h3 key={i} className="font-display text-xl font-semibold text-neutral-900 mt-6 mb-3">{paragraph.slice(3)}</h3>;
              return <p key={i} className="text-neutral-700 leading-relaxed mb-4">{paragraph}</p>;
            })}
          </div>

          {/* Tags */}
          {post.tags && post.tags.length > 0 && (
            <div className="flex flex-wrap gap-2 mt-8 pt-8 border-t border-neutral-100">
              {post.tags.map((tag) => (
                <span key={tag} className="inline-flex items-center gap-1 px-3 py-1 bg-beige-100 text-neutral-600 rounded-full text-sm">
                  <Tag className="w-3 h-3" /> {tag}
                </span>
              ))}
            </div>
          )}

          {/* CTA */}
          <div className="mt-12 p-8 bg-neutral-900 rounded-2xl text-center">
            <h3 className="font-display text-2xl font-semibold text-white mb-3">Experience FRIPET Fashion</h3>
            <p className="text-neutral-400 mb-6">Book a consultation with our master tailors today.</p>
            <Button variant="gold" size="lg"><Link to="/appointments">Book an Appointment</Link></Button>
          </div>
        </div>
      </article>
    </div>
  );
}
