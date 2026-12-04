import React, { useState, useMemo } from 'react';
import { useParams, Link, Navigate } from 'react-router-dom';
import {
  Calendar, Clock, Share2, Copy, Check, Download, ExternalLink,
  ChevronDown, ArrowRight, Sparkles, AlertCircle, CheckCircle2, Info
} from 'lucide-react';
import { SEOHead } from '../components/common/SEOHead';
import { Breadcrumbs } from '../components/common/Breadcrumbs';
import { LiveCountdownTimer } from '../components/countdown/LiveCountdownTimer';
import {
  COUNTDOWN_EVENTS,
  COUNTDOWN_CATEGORIES,
  getCountdownEventBySlug,
} from '../data/countdownEventsData';
import {
  getNextOccurrence,
  getPreviousAndNextOccurrences,
  generateGoogleCalendarUrl,
  generateIcsContent,
} from '../utils/countdownEngine';
import { getResponsiveImageProps } from '../utils/blogImage';

export const CountdownEventPage = () => {
  const { slug } = useParams();
  const event = useMemo(() => getCountdownEventBySlug(slug), [slug]);

  const [copied, setCopied] = useState(false);
  const [openFaq, setOpenFaq] = useState(null);

  const occurrence = useMemo(() => (event ? getNextOccurrence(event) : null), [event]);
  const history = useMemo(() => (event ? getPreviousAndNextOccurrences(event) : { previous: null, upcoming: [] }), [event]);

  const relatedEvents = useMemo(() => {
    if (!event) return [];
    const list = (event.relatedEvents || [])
      .map(relSlug => COUNTDOWN_EVENTS.find(e => e.slug === relSlug && e.published))
      .filter(Boolean);
    return list.slice(0, 4);
  }, [event]);

  if (!event || !occurrence) {
    return <Navigate to="/countdown/" replace />;
  }

  const categoryObj = COUNTDOWN_CATEGORIES.find(c => c.id === event.category);
  const shareUrl = `https://www.birthdaywishly.com/countdown/${event.slug}/`;
  const googleCalUrl = generateGoogleCalendarUrl(event, occurrence);

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Fallback
      const input = document.createElement('input');
      input.value = shareUrl;
      document.body.appendChild(input);
      input.select();
      document.execCommand('copy');
      document.body.removeChild(input);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }
  };

  const handleNativeShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: `${event.name} Countdown`,
          text: `Count down to ${event.name} (${occurrence.formattedDate}) on BirthdayWishly!`,
          url: shareUrl,
        });
        return;
      } catch {
        // User cancelled or share failed; fall back to copy
      }
    }
    handleCopyLink();
  };

  const handleDownloadIcs = () => {
    const ics = generateIcsContent(event, occurrence);
    const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${event.slug}-${occurrence.year}.ics`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const pageSchema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebPage',
        name: event.seoTitle,
        description: event.metaDescription,
        url: `https://birthdaywishly.com${event.canonicalUrl}`,
      },
      ...(event.faqs && event.faqs.length > 0
        ? [
            {
              '@type': 'FAQPage',
              mainEntity: event.faqs.map(f => ({
                '@type': 'Question',
                name: f.q,
                acceptedAnswer: { '@type': 'Answer', text: f.a },
              })),
            },
          ]
        : []),
    ],
  };

  return (
    <div className="min-h-screen bg-[#090B10] w-full overflow-x-hidden">
      <SEOHead
        title={event.seoTitle}
        description={event.metaDescription}
        canonicalUrl={event.canonicalUrl}
        ogImage={event.featuredImage}
        schemaJson={pageSchema}
      />

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-4 pb-20">
        <Breadcrumbs
          items={[
            { label: 'Countdown', href: '/countdown/' },
            { label: event.name, href: event.canonicalUrl },
          ]}
        />

        {/* A. Event Header */}
        <header className="mt-4 mb-8">
          <div className="relative w-full h-56 sm:h-72 md:h-80 rounded-3xl overflow-hidden border border-slate-800/80 bg-slate-900 mb-6">
            <img
              src={event.featuredImage}
              {...getResponsiveImageProps(event.featuredImage, '(max-width: 768px) 100vw, 960px')}
              alt={event.imageAlt}
              width={1200}
              height={630}
              loading="eager"
              fetchPriority="high"
              decoding="async"
              className="w-full h-full object-cover"
            />
            <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-[#090B10] via-black/40 to-transparent" />
            <div className="absolute bottom-5 left-5 right-5 flex flex-wrap items-end justify-between gap-3">
              <div>
                {categoryObj && (
                  <span className="inline-flex items-center px-3 py-1 rounded-full bg-brand-500/20 border border-brand-400/30 text-brand-200 text-xs font-semibold backdrop-blur-sm mb-2">
                    {categoryObj.name}
                  </span>
                )}
                <h1 className="text-2xl sm:text-4xl md:text-5xl font-display font-extrabold text-white tracking-tight">
                  {event.name} Countdown {occurrence.year}
                </h1>
              </div>
            </div>
          </div>

          <p className="text-base sm:text-lg text-slate-300 leading-relaxed mb-4">
            {event.fullDescription}
          </p>

          <div className="flex flex-wrap items-center gap-3 text-sm">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#11141e] border border-slate-800 text-slate-200">
              <Calendar className="w-4 h-4 text-amber-300" />
              <span>Next Occurrence: <strong className="text-white">{occurrence.formattedDate}</strong></span>
            </div>
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#11141e] border border-slate-800 text-slate-300">
              <Clock className="w-4 h-4 text-brand-400" />
              <span>Timezone: {event.timezone === 'local' ? 'Your Local Time' : event.timezone}</span>
            </div>
          </div>

          {occurrence.isProvisional && (
            <div className="mt-4 p-4 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-start gap-3 text-amber-200 text-sm">
              <AlertCircle className="w-5 h-5 shrink-0 mt-0.5 text-amber-400" />
              <div>
                <strong className="font-semibold">Provisional Date Notice:</strong>{' '}
                {occurrence.note || 'This date is estimated and subject to official moon-sighting or regional confirmation.'}
              </div>
            </div>
          )}
          {!occurrence.isProvisional && occurrence.note && (
            <div className="mt-4 p-3.5 rounded-xl bg-slate-900/70 border border-slate-800 flex items-start gap-2.5 text-slate-300 text-xs">
              <Info className="w-4 h-4 shrink-0 mt-0.5 text-slate-400" />
              <span>{occurrence.note}</span>
            </div>
          )}
        </header>

        {/* B. Live Countdown */}
        <section aria-label="Live Countdown Timer" className="mb-8">
          <LiveCountdownTimer event={event} />
        </section>

        {/* F & G. Calendar Integration & Sharing */}
        <section className="mb-12 p-4 sm:p-5 rounded-2xl bg-[#11141e] border border-slate-800 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2.5">
            <a
              href={googleCalUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-500 text-white text-xs font-semibold transition-colors"
            >
              <Calendar className="w-4 h-4" />
              <span>Add to Google Calendar</span>
              <ExternalLink className="w-3 h-3 opacity-80" />
            </a>
            <button
              type="button"
              onClick={handleDownloadIcs}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 text-xs font-semibold transition-colors"
            >
              <Download className="w-4 h-4 text-amber-300" />
              <span>Download .ICS File</span>
            </button>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={handleCopyLink}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 text-xs font-semibold transition-colors"
            >
              {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
              <span>{copied ? 'Link Copied' : 'Copy Link'}</span>
            </button>
            <button
              type="button"
              onClick={handleNativeShare}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 text-xs font-semibold transition-colors"
            >
              <Share2 className="w-4 h-4 text-brand-400" />
              <span>Share</span>
            </button>
          </div>
        </section>

        {/* C. Event Information */}
        <section className="space-y-6 mb-12">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="rounded-2xl bg-[#11141e] border border-slate-800 p-6 space-y-2">
              <h2 className="text-lg font-bold text-white">What is {event.name}?</h2>
              <p className="text-sm text-slate-300 leading-relaxed">{event.whatIs}</p>
            </div>
            <div className="rounded-2xl bg-[#11141e] border border-slate-800 p-6 space-y-2">
              <h2 className="text-lg font-bold text-white">When is {event.name} Celebrated?</h2>
              <p className="text-sm text-slate-300 leading-relaxed">{event.whenCelebrated}</p>
            </div>
          </div>

          <div className="rounded-2xl bg-[#11141e] border border-slate-800 p-6 space-y-2">
            <h2 className="text-lg font-bold text-white">Why is {event.name} Celebrated?</h2>
            <p className="text-sm text-slate-300 leading-relaxed">{event.whyCelebrated}</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="rounded-2xl bg-[#11141e] border border-slate-800 p-6 space-y-3">
              <h2 className="text-lg font-bold text-white">Common Traditions</h2>
              <ul className="space-y-2.5">
                {event.traditions?.map((item, i) => (
                  <li key={i} className="flex items-start gap-2.5 text-sm text-slate-300">
                    <CheckCircle2 className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-2xl bg-[#11141e] border border-slate-800 p-6 space-y-3">
              <h2 className="text-lg font-bold text-white">Ways People Prepare</h2>
              <ul className="space-y-2.5">
                {event.howToPrepare?.map((item, i) => (
                  <li key={i} className="flex items-start gap-2.5 text-sm text-slate-300">
                    <Sparkles className="w-4 h-4 text-brand-400 shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* E. Previous and Next Occurrences */}
        <section className="mb-12 rounded-2xl bg-[#11141e] border border-slate-800 p-6">
          <h2 className="text-lg font-bold text-white mb-4">Previous & Upcoming Occurrences</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {history.previous && (
              <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800/80">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Previous Year</span>
                <p className="text-sm font-semibold text-slate-300 mt-1">{history.previous.formattedDate}</p>
              </div>
            )}
            {history.upcoming.map((occ, idx) => (
              <div
                key={occ.year}
                className={`p-4 rounded-xl border ${
                  idx === 0
                    ? 'bg-brand-500/10 border-brand-500/30'
                    : 'bg-slate-900/60 border-slate-800/80'
                }`}
              >
                <span className={`text-[10px] font-bold uppercase tracking-wider ${idx === 0 ? 'text-amber-300' : 'text-slate-500'}`}>
                  {idx === 0 ? 'Next Occurrence' : `Upcoming (${occ.year})`}
                </span>
                <p className="text-sm font-semibold text-white mt-1">
                  {occ.formattedDate}
                  {occ.isProvisional ? ' (Est.)' : ''}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* I. Related BirthdayWishly Content */}
        {event.relatedBirthdayWishlyLinks?.length > 0 && (
          <section className="mb-12 rounded-2xl bg-gradient-to-r from-brand-950/50 via-[#11141e] to-amber-950/30 border border-brand-500/20 p-6">
            <h2 className="text-lg font-bold text-white mb-2">Celebrate with BirthdayWishly Cards & Wishes</h2>
            <p className="text-xs text-slate-400 mb-4">Create free personalized greeting cards and messages for {event.name}</p>
            <div className="flex flex-wrap gap-3">
              {event.relatedBirthdayWishlyLinks.map((lnk) => (
                <Link
                  key={lnk.href}
                  to={lnk.href}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900/80 hover:bg-slate-800 border border-slate-700 text-xs font-semibold text-amber-200 transition-colors"
                >
                  <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                  <span>{lnk.label}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* D. Related Events */}
        {relatedEvents.length > 0 && (
          <section className="mb-12">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-white">Related Countdowns</h2>
              <Link to="/countdown/" className="text-xs text-brand-400 hover:text-brand-300 font-semibold flex items-center gap-1">
                All Countdowns <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {relatedEvents.map(rel => {
                const relOcc = getNextOccurrence(rel);
                return (
                  <Link
                    key={rel.id}
                    to={`/countdown/${rel.slug}/`}
                    className="group p-4 rounded-2xl bg-[#11141e] border border-slate-800 hover:border-brand-500/40 transition-all"
                  >
                    <p className="text-sm font-bold text-white group-hover:text-brand-200 transition-colors">{rel.name}</p>
                    <p className="text-xs text-slate-400 mt-1">{relOcc?.shortDate}</p>
                    <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-brand-400 mt-3">
                      View timer <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
                    </span>
                  </Link>
                );
              })}
            </div>
          </section>
        )}

        {/* H. Event-Specific FAQ */}
        {event.faqs && event.faqs.length > 0 && (
          <section className="pt-8 border-t border-slate-800/80">
            <h2 className="text-2xl font-bold text-white mb-5">
              {event.name} Countdown FAQs
            </h2>
            <div className="space-y-3">
              {event.faqs.map((faq, idx) => {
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
        )}
      </div>
    </div>
  );
};

export default CountdownEventPage;
