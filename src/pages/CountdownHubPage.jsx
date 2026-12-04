import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  Clock, Search, X, Calendar, ArrowRight, Sparkles, ChevronDown,
  TreePine, Heart, Flame, Star, Users, Globe, Sun, AlertCircle
} from 'lucide-react';
import { SEOHead } from '../components/common/SEOHead';
import { Breadcrumbs } from '../components/common/Breadcrumbs';
import { MiniCountdownPreview } from '../components/countdown/LiveCountdownTimer';
import {
  COUNTDOWN_EVENTS,
  COUNTDOWN_CATEGORIES,
  COUNTDOWN_HUB_FAQS,
} from '../data/countdownEventsData';
import { getNextOccurrence } from '../utils/countdownEngine';
import { getResponsiveImageProps } from '../utils/blogImage';

const CATEGORY_ICONS = {
  TreePine,
  Sparkles,
  Heart,
  Flame,
  Star,
  Users,
  Globe,
  Sun,
};

function CountdownEventCard({ item }) {
  const { event, occurrence } = item;
  return (
    <Link
      to={`/countdown/${event.slug}/`}
      className="group flex flex-col rounded-2xl overflow-hidden border border-slate-800 hover:border-brand-500/40 bg-[#11141e] transition-all duration-300 hover:shadow-[0_8px_32px_-8px_rgba(0,0,0,0.7)] hover:-translate-y-1"
    >
      <div className="relative h-44 bg-slate-900 overflow-hidden">
        <img
          src={event.featuredImage}
          {...getResponsiveImageProps(event.featuredImage, '(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 380px')}
          alt={event.imageAlt}
          width={600}
          height={350}
          loading="lazy"
          decoding="async"
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/15 to-transparent pointer-events-none" />
        {occurrence?.isProvisional && (
          <span className="absolute top-3 right-3 inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-500/20 border border-amber-400/40 text-amber-200 text-[10px] font-semibold backdrop-blur-sm">
            <AlertCircle className="w-3 h-3" />
            Estimated
          </span>
        )}
        <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between gap-2">
          <span className="text-[11px] font-medium text-slate-200 flex items-center gap-1 bg-black/50 backdrop-blur-sm px-2.5 py-1 rounded-lg border border-white/10">
            <Calendar className="w-3 h-3 text-amber-300" />
            {occurrence?.shortDate}
          </span>
        </div>
      </div>

      <div className="flex flex-col flex-1 p-5 space-y-3">
        <h3 className="text-base font-bold text-white group-hover:text-brand-200 transition-colors leading-snug">
          {event.name}
        </h3>
        <p className="text-xs text-slate-400 leading-relaxed line-clamp-2 flex-1">
          {event.shortDescription}
        </p>

        {occurrence && (
          <div className="pt-1">
            <MiniCountdownPreview targetTimestamp={occurrence.timestamp} />
          </div>
        )}

        <div className="pt-3 mt-auto border-t border-slate-800/60 flex items-center justify-between text-xs font-semibold text-brand-400 group-hover:text-brand-300">
          <span>View live countdown</span>
          <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
        </div>
      </div>
    </Link>
  );
}

export const CountdownHubPage = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState('all');
  const [openFaq, setOpenFaq] = useState(null);

  const enrichedEvents = useMemo(() => {
    const now = Date.now();
    return COUNTDOWN_EVENTS.filter(e => e.published)
      .map(event => ({
        event,
        occurrence: getNextOccurrence(event, now),
      }))
      .sort((a, b) => (a.occurrence?.timestamp || Infinity) - (b.occurrence?.timestamp || Infinity));
  }, []);

  const upcomingEvents = useMemo(() => enrichedEvents.slice(0, 4), [enrichedEvents]);
  const popularEvents = useMemo(() => enrichedEvents.filter(item => item.event.popular).slice(0, 8), [enrichedEvents]);

  const filteredEvents = useMemo(() => {
    return enrichedEvents.filter(({ event }) => {
      const matchesCat = activeCategory === 'all' || event.category === activeCategory;
      const q = searchQuery.trim().toLowerCase();
      const matchesSearch = !q ||
        event.name.toLowerCase().includes(q) ||
        event.shortDescription.toLowerCase().includes(q);
      return matchesCat && matchesSearch;
    });
  }, [enrichedEvents, activeCategory, searchQuery]);

  const pageSchema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'CollectionPage',
        name: 'BirthdayWishly Evergreen Countdown',
        description: 'Live evergreen countdown timers for Christmas, New Year, Valentine’s Day, Easter, Mother’s Day, Eid, Diwali, and major global celebrations.',
        url: 'https://birthdaywishly.com/countdown/',
      },
      {
        '@type': 'FAQPage',
        mainEntity: COUNTDOWN_HUB_FAQS.map(f => ({
          '@type': 'Question',
          name: f.q,
          acceptedAnswer: { '@type': 'Answer', text: f.a },
        })),
      },
    ],
  };

  return (
    <div className="min-h-screen bg-[#090B10] w-full overflow-x-hidden">
      <SEOHead
        title="Holiday & Event Countdowns – Live Evergreen Timers | BirthdayWishly"
        description="Track live second-by-second countdowns to Christmas, New Year, Valentine’s Day, Halloween, Thanksgiving, Easter, Diwali, Eid, and seasonal milestones."
        canonicalUrl="/countdown/"
        schemaJson={pageSchema}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4 pb-20">
        <Breadcrumbs items={[{ label: 'Countdown', href: '/countdown/' }]} />

        {/* Hero Section */}
        <section className="relative text-center max-w-4xl mx-auto pt-6 pb-12 space-y-5">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-12 left-1/2 -translate-x-1/2 w-[560px] h-[220px] rounded-full opacity-25 blur-3xl"
            style={{ background: 'radial-gradient(ellipse, #a855f7 0%, #f59e0b 50%, transparent 80%)' }}
          />
          <div className="relative inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-brand-500/10 border border-brand-500/25 text-brand-300 text-xs font-semibold">
            <Clock className="w-3.5 h-3.5 text-amber-300" />
            <span>Evergreen Live Timers</span>
          </div>
          <h1 className="relative text-3xl sm:text-5xl font-display font-extrabold text-white tracking-tight leading-tight">
            BirthdayWishly Countdown
          </h1>
          <p className="relative text-base sm:text-lg text-slate-300 max-w-2xl mx-auto leading-relaxed">
            Follow accurate, second-by-second countdowns to your favorite holidays, family milestones, cultural festivals, and seasonal events—automatically updated every year.
          </p>

          {/* Search Events */}
          <div className="relative max-w-md mx-auto pt-2">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 pointer-events-none mt-1" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search countdowns (e.g. Christmas, Eid, Easter)…"
              aria-label="Search countdown events"
              className="w-full pl-11 pr-10 py-3 rounded-2xl bg-[#11141e] border border-slate-800 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-brand-500/70 focus:ring-2 focus:ring-brand-500/20 transition-all"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 mt-1 text-slate-500 hover:text-slate-300"
                aria-label="Clear search"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </section>

        {/* Upcoming Events Section */}
        {!searchQuery && activeCategory === 'all' && (
          <section className="mb-16">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-2xl font-bold text-white">Upcoming Events</h2>
                <p className="text-xs text-slate-400 mt-1">The next celebrations arriving soonest on the calendar</p>
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {upcomingEvents.map(item => (
                <CountdownEventCard key={item.event.id} item={item} />
              ))}
            </div>
          </section>
        )}

        {/* Popular Countdowns Section */}
        {!searchQuery && activeCategory === 'all' && (
          <section className="mb-16">
            <div className="mb-6">
              <h2 className="text-2xl font-bold text-white">Popular Countdowns</h2>
              <p className="text-xs text-slate-400 mt-1">Most-tracked holidays and global celebrations</p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {popularEvents.map(item => (
                <CountdownEventCard key={item.event.id} item={item} />
              ))}
            </div>
          </section>
        )}

        {/* Browse by Category + Full Grid */}
        <section id="browse-categories" className="mb-16">
          <div className="mb-6">
            <h2 className="text-2xl font-bold text-white">Browse by Category</h2>
            <p className="text-xs text-slate-400 mt-1">Filter all {COUNTDOWN_EVENTS.length} evergreen event countdowns</p>
          </div>

          <div className="flex items-center gap-2 overflow-x-auto pb-4 mb-6 scrollbar-thin">
            <button
              type="button"
              onClick={() => setActiveCategory('all')}
              className={`px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all flex items-center gap-2 ${
                activeCategory === 'all'
                  ? 'bg-brand-500 text-white shadow-md shadow-brand-500/25'
                  : 'bg-[#11141e] border border-slate-800 text-slate-400 hover:text-white hover:border-slate-700'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>All Events ({COUNTDOWN_EVENTS.length})</span>
            </button>
            {COUNTDOWN_CATEGORIES.map(cat => {
              const Icon = CATEGORY_ICONS[cat.icon] || Star;
              const isActive = activeCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setActiveCategory(isActive ? 'all' : cat.id)}
                  className={`px-4 py-2 rounded-xl text-xs font-medium whitespace-nowrap transition-all flex items-center gap-2 ${
                    isActive
                      ? 'bg-brand-500 text-white font-semibold shadow-md shadow-brand-500/25'
                      : 'bg-[#11141e] border border-slate-800 text-slate-400 hover:text-white hover:border-slate-700'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{cat.name}</span>
                </button>
              );
            })}
          </div>

          {filteredEvents.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-800 p-12 text-center bg-[#11141e]/50 space-y-3">
              <p className="text-white font-semibold">No countdowns matched "{searchQuery}"</p>
              <button
                type="button"
                onClick={() => { setSearchQuery(''); setActiveCategory('all'); }}
                className="px-4 py-2 rounded-xl bg-brand-500 text-white text-xs font-semibold hover:bg-brand-400 transition-colors"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {filteredEvents.map(item => (
                <CountdownEventCard key={item.event.id} item={item} />
              ))}
            </div>
          )}
        </section>

        {/* FAQ Section */}
        <section className="max-w-4xl mx-auto pt-8 border-t border-slate-800/80">
          <div className="text-center mb-8">
            <h2 className="text-2xl sm:text-3xl font-bold text-white mb-2">
              Frequently Asked Questions
            </h2>
            <p className="text-sm text-slate-400">
              How our evergreen countdown dates, timezones, and calendar tools work
            </p>
          </div>
          <div className="space-y-3">
            {COUNTDOWN_HUB_FAQS.map((faq, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={idx} className="rounded-xl bg-[#11141e] border border-slate-800 overflow-hidden">
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    aria-expanded={isOpen}
                    className="w-full px-5 py-4 text-left flex items-center justify-between gap-4 hover:bg-slate-800/40 transition-colors"
                  >
                    <span className="font-semibold text-sm sm:text-base text-slate-100">{faq.q}</span>
                    <ChevronDown className={`w-4 h-4 text-slate-400 transition-transform shrink-0 ${isOpen ? 'rotate-180 text-amber-300' : ''}`} />
                  </button>
                  {isOpen && (
                    <div className="px-5 pb-4 pt-1 text-sm text-slate-300 leading-relaxed border-t border-slate-800/60">
                      {faq.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
};

export default CountdownHubPage;
