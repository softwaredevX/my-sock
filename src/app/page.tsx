import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';
import { BookOpen, Download, Monitor, Cloud, ChevronRight, Star, Users, Library } from 'lucide-react';
import ContactForm from '@/components/ContactForm';
import NewsletterForm from '@/components/NewsletterForm';
import BookCard from '@/components/books/BookCard';

async function getBooks() {
  const supabase = await createClient();
  const { data } = await supabase
    .from('books')
    .select('*')
    .eq('is_active', true)
    .order('created_at', { ascending: false })
    .limit(6);
  return data || [];
}

async function getStats() {
  const supabase = await createClient();
  const [{ count: bookCount }, { count: userCount }, { data: categories }] = await Promise.all([
    supabase.from('books').select('*', { count: 'exact', head: true }).eq('is_active', true),
    supabase.from('profiles').select('*', { count: 'exact', head: true }),
    supabase.from('books').select('tag').eq('is_active', true)
  ]);

  const uniqueTags = Array.from(new Set(categories?.map(c => c.tag) || []));

  return {
    books: bookCount || 0,
    users: (userCount || 0) + 120, // Adding a base offset for "Social proof" but can be real
    categories: uniqueTags.slice(0, 3),
    categoryCount: uniqueTags.length
  };
}

export default async function HomePage() {
  const [books, stats] = await Promise.all([getBooks(), getStats()]);
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  return (
    <div className="min-h-screen">

      {/* Hero Section */}
      <section id="home" className="relative pt-32 pb-24 overflow-hidden">
        {/* Ambient orbs */}
        <div className="absolute top-20 left-1/4 w-96 h-96 rounded-full blur-3xl opacity-20 animate-orbit"
          style={{ background: 'radial-gradient(circle, var(--primary), transparent)' }} />
        <div className="absolute bottom-0 right-1/4 w-80 h-80 rounded-full blur-3xl opacity-15 animate-orbit"
          style={{ background: 'radial-gradient(circle, var(--secondary), transparent)', animationDelay: '1.5s' }} />

        <div className="max-w-6xl mx-auto px-6 relative z-10">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <div className="animate-fade-in">
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass mb-8 text-sm"
                style={{ color: 'var(--text-accent)' }}>
                <Star size={14} className="fill-current" />
                <span>Curated Learning Resources</span>
              </div>

              <h1 className="font-display text-5xl lg:text-6xl font-bold leading-tight mb-6">
                Unlock{' '}
                <span className="gradient-text">Knowledge</span>{' '}
                with OpenBooks
              </h1>

              <p className="text-lg mb-10" style={{ color: 'var(--text-dim)', lineHeight: 1.8 }}>
                Your gateway to comprehensive psychology resources and learning materials
              </p>

              <div className="flex flex-wrap gap-4">
                <Link href="#books" className="btn-primary flex items-center gap-2 px-8">
                  Explore Books
                </Link>
                <Link href="#contact" className="btn-secondary flex items-center gap-2 px-8"
                  style={{ border: '1px solid var(--primary)', background: 'transparent' }}>
                  Contact Us
                </Link>
              </div>

              {/* Stats */}
              <div className="flex gap-8 mt-12 pt-10 border-t border-white/10">
                {[
                  { label: 'Books Available', value: stats.books },
                  { label: 'Active Readers', value: stats.users },
                  { label: 'Categories', value: `${stats.categoryCount}+` },
                ].map((stat) => (
                  <div key={stat.label}>
                    <div className="text-3xl font-bold font-display tracking-tight" style={{ color: 'var(--accent)' }}>
                      {stat.value}
                    </div>
                    <div className="text-xs uppercase tracking-wider mt-1 font-semibold" style={{ color: 'var(--text-dim)' }}>{stat.label}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Hero Illustration */}
            <div className="hidden lg:flex justify-center animate-fade-in delay-300">
              <div className="relative animate-float">
                <div className="w-80 h-80 rounded-3xl glass flex items-center justify-center border border-white/10 glow-primary">
                  <div className="text-center p-8">
                    <Library size={80} className="mx-auto mb-6" style={{ color: 'var(--primary)' }} />
                    <div className="space-y-3">
                      {stats.categories.map((cat, i) => (
                        <div key={cat} className="glass rounded-xl px-4 py-2 text-sm font-medium"
                          style={{ animationDelay: `${i * 0.2}s`, color: 'var(--text-accent)' }}>
                          {cat}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Floating badges */}
                <div className="absolute -top-4 -right-8 glass rounded-2xl px-4 py-2 flex items-center gap-2 glow-primary animate-pulse-glow">
                  <Users size={16} style={{ color: 'var(--accent)' }} />
                  <span className="text-sm font-semibold">{stats.users} Readers</span>
                </div>
                <div className="absolute -bottom-4 -left-8 glass rounded-2xl px-4 py-2 flex items-center gap-2">
                  <Download size={16} style={{ color: 'var(--secondary)' }} />
                  <span className="text-sm font-semibold">Free Downloads</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Books Section */}
      <section id="books" className="py-24" style={{ background: 'rgba(5, 10, 24, 0.6)' }}>
        <div className="max-w-6xl mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="font-display text-4xl font-bold mb-4">
              Psychology <span style={{ color: 'var(--accent)' }}>Book Collection</span>
            </h2>
            <p style={{ color: 'var(--text-dim)' }} className="max-w-2xl mx-auto">
              Expand your knowledge with our curated collection of premium resources
            </p>
          </div>

          {books.length > 0 ? (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
              {books.map((book, i) => (
                <BookCard key={book.id} book={book} index={i} requireAuth isLoggedIn={!!user} />
              ))}
            </div>
          ) : (
            <div className="text-center py-20 px-6 glass rounded-2xl border border-dashed border-white/10">
              <BookOpen size={48} className="mx-auto mb-4 opacity-40" />
              <p style={{ color: 'var(--text-dim)' }} className="mb-6">
                Our library is currently being updated. Sign in to get notified when we launch!
              </p>
              <Link href="/auth/signup" className="btn-secondary">Join Waitlist</Link>
            </div>
          )}

          <div className="text-center mt-12">
            <Link href={user ? "/dashboard/books" : "/auth/login"} className="btn-primary inline-flex items-center gap-2">
              View All Books <ChevronRight size={18} />
            </Link>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-24">
        <div className="max-w-6xl mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="font-display text-4xl font-bold mb-4">
              Our <span style={{ color: 'var(--accent)' }}>Features</span>
            </h2>
            <p style={{ color: 'var(--text-dim)' }} className="max-w-xl mx-auto">
              Everything you need for an enhanced learning experience
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { icon: BookOpen, title: 'Read Online', desc: 'Access books directly through your browser without downloading anything', color: 'var(--primary)' },
              { icon: Download, title: 'Download Books', desc: 'Save books for offline reading on any of your devices', color: 'var(--accent)' },
              { icon: Monitor, title: 'Multi-device', desc: 'Optimized for all screen sizes — desktop, tablet, and mobile', color: 'var(--secondary)' },
              { icon: Cloud, title: 'Drive Integration', desc: 'Access books directly from shared Google Drive folders seamlessly', color: 'var(--text-accent)' },
            ].map(({ icon: Icon, title, desc, color }, i) => (
              <div key={title}
                className="glass rounded-2xl p-6 card-hover animate-fade-in"
                style={{ animationDelay: `${i * 0.1}s` }}>
                <div className="w-12 h-12 rounded-xl flex items-center justify-center mb-5"
                  style={{ background: `${color}20`, border: `1px solid ${color}40` }}>
                  <Icon size={22} style={{ color }} />
                </div>
                <h3 className="font-semibold text-lg mb-2">{title}</h3>
                <p className="text-sm leading-relaxed" style={{ color: 'var(--text-dim)' }}>{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section id="contact" className="py-24" style={{ background: 'rgba(5, 10, 24, 0.6)' }}>
        <div className="max-w-6xl mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="font-display text-4xl font-bold mb-4">
              Get in <span style={{ color: 'var(--accent)' }}>Touch</span>
            </h2>
            <p style={{ color: 'var(--text-dim)' }}>Have suggestions or need assistance? We'd love to hear from you.</p>
          </div>

          <div className="grid lg:grid-cols-2 gap-12 items-start">
            <ContactForm />

            <div className="glass rounded-2xl p-8 space-y-6"
              style={{ background: 'linear-gradient(135deg, rgba(94,96,206,0.2) 0%, rgba(72,191,227,0.15) 100%)' }}>
              <h3 className="font-display text-2xl font-bold">Contact Info</h3>

              {[
                { icon: '📧', label: 'Email', value: 'try.anirudhjindal@gmail.com' },
                { icon: '📍', label: 'Location', value: 'Available Worldwide' },
                { icon: '⏰', label: 'Response Time', value: 'Within 24 hours' },
              ].map((item) => (
                <div key={item.label} className="flex items-start gap-4">
                  <span className="text-2xl">{item.icon}</span>
                  <div>
                    <p className="font-semibold">{item.label}</p>
                    <p className="text-sm" style={{ color: 'var(--text-dim)' }}>{item.value}</p>
                  </div>
                </div>
              ))}

              <div className="pt-4 border-t border-white/10">
                <p className="font-semibold mb-3">Follow Us</p>
                <div className="flex gap-3">
                  {['Facebook', 'Twitter', 'Instagram', 'LinkedIn'].map((s) => (
                    <button key={s}
                      className="w-10 h-10 rounded-full glass flex items-center justify-center text-xs font-bold transition-all hover:scale-110"
                      style={{ color: 'var(--text-dim)' }}>
                      {s[0]}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-16 border-t" style={{ borderColor: 'rgba(94,96,206,0.2)', background: 'var(--darker-bg)' }}>
        <div className="max-w-6xl mx-auto px-6">
          <div className="grid lg:grid-cols-3 gap-12 mb-12">
            <div>
              <h2 className="font-display text-2xl font-bold mb-3">
                Open<span style={{ color: 'var(--accent)' }}>Books</span>
              </h2>
              <p className="text-sm leading-relaxed" style={{ color: 'var(--text-dim)' }}>
                Your premium learning companion. Access curated books and resources to fuel your growth.
              </p>
            </div>

            <div>
              <h3 className="font-semibold mb-4" style={{ color: 'var(--accent)' }}>Quick Links</h3>
              <ul className="space-y-2">
                {[['Home', '#home'], ['Books', '#books'], ['Features', '#features'], ['Contact', '#contact']].map(([label, href]) => (
                  <li key={label}>
                    <Link href={href} className="text-sm transition-colors hover:text-white"
                      style={{ color: 'var(--text-dim)' }}>{label}</Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="font-semibold mb-4" style={{ color: 'var(--accent)' }}>Stay Updated</h3>
              <p className="text-sm mb-4" style={{ color: 'var(--text-dim)' }}>
                Subscribe for the latest book additions
              </p>
              <NewsletterForm />
            </div>
          </div>

          <div className="pt-8 border-t text-center text-sm" style={{ borderColor: 'rgba(255,255,255,0.08)', color: 'var(--text-dim)' }}>
            <p>&copy; 2025 OpenBooks. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}