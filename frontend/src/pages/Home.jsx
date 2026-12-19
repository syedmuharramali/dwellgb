// pages/Home.jsx
import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { motion, useReducedMotion } from 'framer-motion';
import { Search, ArrowRight, Home as HomeIcon } from '@/components/icons';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { DISTRICTS, POPULAR_AREAS, PROPERTY_TYPES } from '../lib/constants';
import { formatRent } from '../lib/format';
import ListingCard, { ListingCardSkeleton } from '../components/ListingCard';
import { Reveal, StaggerGrid, StaggerItem } from '../components/motion';
import { SITE_IMAGES, DISTRICT_IMAGES } from '../lib/images';
import { NumberTicker, ShineBadge, Marquee } from '../components/ui/magic';
import HowItWorks from '../components/home/HowItWorks';
import TrustSection from '../components/home/TrustSection';
import Select from '../components/ui/Select';

// TODO: apni asli site ka naam aur domain yahan daalo (ya .env mein VITE_SITE_URL)
const SITE_URL = import.meta.env.VITE_SITE_URL || 'https://www.yourdomain.com';
const SITE_NAME = 'Your Site Name';
const HOME_TITLE = `${SITE_NAME} | Houses & Rentals in Gilgit-Baltistan`;
const HOME_DESCRIPTION =
  'Browse verified rental homes, flats and properties across Gilgit-Baltistan. Search by district, area and property type.';

const fadeUp = {
  hidden: { opacity: 0, y: 16 },
  show: (i = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.55, delay: i * 0.08, ease: [0.2, 0.8, 0.2, 1] },
  }),
};

// Below-the-fold sections ko browser tab tak render nahi karega jab tak scroll na ho (faster first paint)
const deferRender = { contentVisibility: 'auto', containIntrinsicSize: '0 600px' };

/** One district card: photo (or colour), name and how many homes are listed there. */
function DistrictTile({ district, info, big = false }) {
  const { t } = useLanguage();
  const image = DISTRICT_IMAGES[district];
  return (
    <Link
      to={`/listings?district=${district}`}
      className={`group relative overflow-hidden rounded-3xl bg-pine text-white flex flex-col justify-end p-5 md:p-6 shadow-card hover:shadow-lift transition-shadow focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet ${
        big ? 'col-span-2 md:row-span-2 h-56 sm:h-64 md:h-auto' : 'h-40 md:h-auto'
      }`}
    >
      {image && (
        <img
          src={image}
          alt=""
          loading="lazy"
          decoding="async"
          className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105 motion-reduce:transition-none"
        />
      )}
      <div className="absolute inset-0 bg-linear-to-t from-black/75 via-black/20 to-transparent" aria-hidden="true" />
      <div className="relative flex items-end justify-between gap-3">
        <div className="min-w-0">
          <p className={`font-extrabold truncate ${big ? 'text-3xl md:text-4xl' : 'text-xl md:text-2xl'}`}>
            {t(`district.${district}`)}
          </p>
          <p className="text-sm text-white/85 mt-1">
            {info
              ? t('home.districtCount', { n: info.count, rent: formatRent(info.avgRent, { compact: true }) })
              : t('home.districtSoon')}
          </p>
        </div>
        <span className="w-10 h-10 shrink-0 rounded-full bg-white/15 border border-white/25 backdrop-blur-md flex items-center justify-center transition-colors group-hover:bg-white group-hover:text-pine">
          <ArrowRight className="w-4 h-4 rtl:rotate-180" />
        </span>
      </div>
    </Link>
  );
}

function HeroSearch() {
  const { t } = useLanguage();
  const navigate = useNavigate();
  const [district, setDistrict] = useState('');
  const [q, setQ] = useState('');
  const [type, setType] = useState('');

  function submit(e) {
    e.preventDefault();
    const p = new URLSearchParams();
    if (district) p.set('district', district);
    if (q.trim()) p.set('q', q.trim());
    if (type) p.set('propertyType', type);
    navigate(`/listings?${p}`);
  }

  return (
    <form
      role="search"
      onSubmit={submit}
      className="bg-surface rounded-3xl md:rounded-full shadow-pop p-2 grid grid-cols-1 md:grid-cols-[1.1fr_1.3fr_1fr_auto] gap-1 text-ink"
    >
      <div className="px-5 py-2.5 md:py-2 rounded-2xl md:rounded-full hover:bg-sunken transition-colors">
        <span className="block text-[11px] font-bold uppercase tracking-wider text-ink-2">{t('home.where')}</span>
        <Select
          label={t('home.where')}
          value={district}
          onChange={setDistrict}
          options={[{ value: '', label: t('home.allDistricts') }, ...DISTRICTS.map((d) => ({ value: d, label: t(`district.${d}`) }))]}
          buttonClassName="text-sm font-medium cursor-pointer py-0.5"
        />
      </div>

      <label className="px-5 py-2.5 md:py-2 rounded-2xl md:rounded-full hover:bg-sunken transition-colors md:border-s border-line cursor-text">
        <span className="block text-[11px] font-bold uppercase tracking-wider text-ink-2">{t('home.area')}</span>
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder={t('home.areaPlaceholder')}
          autoComplete="off"
          className="w-full bg-transparent text-sm font-medium outline-none placeholder:text-muted"
        />
      </label>

      <div className="px-5 py-2.5 md:py-2 rounded-2xl md:rounded-full hover:bg-sunken transition-colors md:border-s border-line">
        <span className="block text-[11px] font-bold uppercase tracking-wider text-ink-2">{t('home.type')}</span>
        <Select
          label={t('home.type')}
          value={type}
          onChange={setType}
          options={[{ value: '', label: t('home.anyType') }, ...PROPERTY_TYPES.map((p) => ({ value: p, label: t(`type.${p}`) }))]}
          buttonClassName="text-sm font-medium cursor-pointer py-0.5"
        />
      </div>

      <button
        type="submit"
        className="btn btn-primary h-14 md:h-auto md:w-14 md:min-h-14 rounded-2xl md:rounded-full"
        aria-label={t('home.search')}
      >
        <Search className="w-5 h-5" aria-hidden="true" />
        <span className="md:sr-only">{t('home.search')}</span>
      </button>
    </form>
  );
}

export default function Home() {
  const { t } = useLanguage();
  const { user } = useAuth();
  const reduceMotion = useReducedMotion();
  const isTenant = user?.role === 'tenant';

  const [latest, setLatest] = useState(null);
  const [stats, setStats] = useState(null);

  useEffect(() => {
    const ac = new AbortController();
    api
      .get('/listings', { params: { limit: 8, sort: 'newest' }, signal: ac.signal })
      .then((r) => setLatest(r.data.items))
      .catch(() => setLatest([]));
    api.get('/listings/stats', { signal: ac.signal }).then((r) => setStats(r.data)).catch(() => {});
    return () => ac.abort();
  }, []);

  const byDistrict = useMemo(
    () => Object.fromEntries((stats?.districts || []).map((d) => [d.district, d])),
    [stats]
  );
  const featuredDistricts = ['Gilgit', 'Hunza', 'Skardu', 'Nagar', 'Ghanche'];
  const otherDistricts = useMemo(() => DISTRICTS.filter((d) => !featuredDistricts.includes(d)), []);

  const statItems = [
    { v: stats?.total ?? 0, l: t('home.statListings') },
    { v: DISTRICTS.length, l: t('home.statDistricts') },
    { v: stats?.owners ?? 0, l: t('home.statOwners') },
    { v: 0, l: t('home.statFees'), prefix: 'Rs ' },
  ];

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebSite',
        '@id': `${SITE_URL}/#website`,
        url: SITE_URL,
        name: SITE_NAME,
        inLanguage: 'en',
        potentialAction: {
          '@type': 'SearchAction',
          target: { '@type': 'EntryPoint', urlTemplate: `${SITE_URL}/listings?q={search_term_string}` },
          'query-input': 'required name=search_term_string',
        },
      },
      {
        '@type': 'Organization',
        '@id': `${SITE_URL}/#organization`,
        name: SITE_NAME,
        url: SITE_URL,
        logo: `${SITE_URL}/logo.png`,
      },
    ],
  };

  return (
    <div>
      <Helmet>
        <title>{HOME_TITLE}</title>
        <meta name="description" content={HOME_DESCRIPTION} />
        <link rel="canonical" href={`${SITE_URL}/`} />
        <meta property="og:type" content="website" />
        <meta property="og:title" content={HOME_TITLE} />
        <meta property="og:description" content={HOME_DESCRIPTION} />
        <meta property="og:url" content={`${SITE_URL}/`} />
        <meta property="og:image" content={`${SITE_URL}/og-image.jpg`} />
        <meta name="twitter:card" content="summary_large_image" />
        <script type="application/ld+json">{JSON.stringify(jsonLd)}</script>
      </Helmet>

      {/* ---------------- Hero ---------------- */}
      <section className="relative -mt-16 md:-mt-[72px] pt-16 md:pt-[72px] overflow-hidden bg-pine-900 text-white min-h-[600px] md:min-h-[86vh] flex items-center">
        <motion.img
          src={SITE_IMAGES.hero}
          alt=""
          aria-hidden="true"
          fetchPriority="high"
          decoding="async"
          width="1920"
          height="1080"
          className="absolute inset-0 w-full h-full object-cover will-change-transform"
          initial={reduceMotion ? false : { scale: 1.08 }}
          animate={{ scale: 1 }}
          transition={{ duration: 8, ease: 'easeOut' }}
        />

        <div className="absolute inset-0 bg-linear-to-r from-pine-900/90 via-pine-900/55 to-transparent rtl:bg-linear-to-l" aria-hidden="true" />
        <div className="absolute inset-0 bg-linear-to-t from-pine-900/85 via-transparent to-pine-900/40" aria-hidden="true" />

        {/* Blur-animated blobs sirf desktop par: mobile GPU par heavy hote hain */}
        <div className="hidden md:block" aria-hidden="true">
          <div className="aurora -start-24 top-1/4 w-[28rem] h-[28rem] bg-violet/40" />
          <div className="aurora start-1/3 -bottom-24 w-[24rem] h-[24rem] bg-rose/30 [animation-delay:-6s]" />
        </div>

        <div className="relative container-page w-full pt-14 pb-32 md:pt-20 md:pb-44">
          <motion.div initial="hidden" animate="show" variants={fadeUp} custom={0}>
            <ShineBadge className="bg-white/10 backdrop-blur-md text-white">{t('home.badge')}</ShineBadge>
          </motion.div>

          <motion.h1
            initial="hidden"
            animate="show"
            variants={fadeUp}
            custom={1}
            className="mt-6 text-[2.25rem] leading-[1.1] sm:text-5xl md:text-6xl lg:text-7xl font-extrabold max-w-3xl drop-shadow-sm text-balance"
          >
            {t('home.title1')}{' '}
            <span className="font-serif italic font-normal text-gradient-light pe-1">{t('home.title2')}</span>{' '}
            {t('home.title3')}
          </motion.h1>

          <motion.p
            initial="hidden"
            animate="show"
            variants={fadeUp}
            custom={2}
            className="mt-5 text-base sm:text-lg md:text-xl text-white/85 max-w-xl leading-relaxed"
          >
            {t('home.subtitle')}
          </motion.p>

          <motion.div initial="hidden" animate="show" variants={fadeUp} custom={3} className="mt-8 md:mt-9 max-w-4xl">
            <HeroSearch />
            <div className="mt-4 flex flex-wrap items-center gap-2 text-sm">
              <span className="text-white/75 me-1">{t('home.popular')}</span>
              {POPULAR_AREAS.slice(0, 5).map((p) => (
                <Link
                  key={p.area}
                  to={`/listings?district=${p.district}&area=${encodeURIComponent(p.area)}`}
                  className="px-3 py-1 rounded-full bg-white/10 hover:bg-white/25 border border-white/20 backdrop-blur-md transition-colors"
                >
                  {p.area}
                </Link>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* ---------------- Stats: gap-px trick se clean grid lines ---------------- */}
      <section className="container-page -mt-12 md:-mt-14 relative z-10">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-px bg-line overflow-hidden rounded-3xl shadow-card border border-line">
          {statItems.map((s, i) => (
            <div key={i} className="bg-surface p-5 md:p-7 text-center">
              <p className="font-display text-2xl sm:text-3xl md:text-[2.6rem] font-extrabold text-gradient leading-none py-1">
                <NumberTicker value={s.v} prefix={s.prefix} />
              </p>
              <p className="text-xs sm:text-sm text-ink-2 mt-2">{s.l}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ---------------- Districts ---------------- */}
      <Reveal as="section" className="container-page mt-16 md:mt-24" style={deferRender} aria-labelledby="districts-heading">
        <div className="flex items-end justify-between gap-4 mb-6 md:mb-8">
          <div>
            <p className="text-gradient font-semibold text-sm uppercase tracking-wider w-fit">{t('home.exploreKicker')}</p>
            <h2 id="districts-heading" className="text-2xl sm:text-3xl md:text-4xl font-extrabold mt-2">
              {t('home.exploreTitle')}
            </h2>
          </div>
          <Link to="/listings" className="hidden sm:inline-flex btn btn-ghost">
            {t('home.seeAll')} <ArrowRight className="w-4 h-4 rtl:rotate-180" />
          </Link>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 md:grid-rows-2 gap-3 md:gap-4 md:h-[520px]">
          {featuredDistricts.map((d, i) => (
            <DistrictTile key={d} district={d} info={byDistrict[d]} big={i === 0} />
          ))}
        </div>

        <div className="mt-5 flex items-center gap-3">
          <span className="text-sm text-ink-2 shrink-0 hidden sm:inline">{t('home.moreDistricts')}</span>
          <Marquee className="flex-1">
            {otherDistricts.map((d) => (
              <Link
                key={d}
                to={`/listings?district=${d}`}
                className="shrink-0 px-3.5 py-1.5 rounded-full border border-line bg-surface text-sm font-medium hover:border-violet hover:text-violet transition-colors"
              >
                {t(`district.${d}`)}
                {byDistrict[d] && <span className="ms-1.5 text-muted ltr-nums">{byDistrict[d].count}</span>}
              </Link>
            ))}
          </Marquee>
        </div>
      </Reveal>

      {/* ---------------- Latest listings ---------------- */}
      <Reveal as="section" className="container-page mt-16 md:mt-24" style={deferRender} aria-labelledby="latest-heading">
        <div className="flex items-end justify-between gap-4 mb-6 md:mb-8">
          <div>
            <p className="text-gradient font-semibold text-sm uppercase tracking-wider w-fit">{t('home.latestKicker')}</p>
            <h2 id="latest-heading" className="text-2xl sm:text-3xl md:text-4xl font-extrabold mt-2">
              {t('home.latestTitle')}
            </h2>
          </div>
          <Link to="/listings" className="btn btn-secondary">
            {t('home.seeAll')} <ArrowRight className="w-4 h-4 rtl:rotate-180" />
          </Link>
        </div>

        {latest === null ? (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-4 md:gap-x-5 gap-y-8">
            {Array.from({ length: 8 }).map((_, i) => <ListingCardSkeleton key={i} />)}
          </div>
        ) : (
          <StaggerGrid className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-4 md:gap-x-5 gap-y-8">
            {latest.map((l) => (
              <StaggerItem key={l.id}>
                <ListingCard listing={l} />
              </StaggerItem>
            ))}
          </StaggerGrid>
        )}

        {latest && latest.length === 0 && (
          <div className="card p-8 md:p-10 text-center">
            <p className="font-semibold">{t('home.noListingsYet')}</p>
            <Link to="/register?role=owner" className="btn btn-primary mt-4">{t('nav.listProperty')}</Link>
          </div>
        )}
      </Reveal>

      <div style={deferRender}>
        <HowItWorks />
      </div>

      <div style={deferRender}>
        <TrustSection />
      </div>

      {/* ---------------- Closing CTA ---------------- */}
      <Reveal as="section" className="container-page mt-20 md:mt-28" style={deferRender}>
        <div className="relative overflow-hidden rounded-[1.75rem] md:rounded-[2rem] min-h-[300px] md:min-h-[400px] flex items-end text-white shadow-lift">
          <img
            src={SITE_IMAGES.owner}
            alt=""
            aria-hidden="true"
            loading="lazy"
            decoding="async"
            onError={(e) => {
              if (!e.currentTarget.src.endsWith(SITE_IMAGES.cta)) e.currentTarget.src = SITE_IMAGES.cta;
            }}
            className="absolute inset-0 w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-linear-to-t from-pine-900/95 via-pine-900/60 to-pine-900/10" aria-hidden="true" />
          <div className="relative w-full p-6 sm:p-8 md:p-14 flex flex-col md:flex-row md:items-end gap-6 justify-between">
            <div className="max-w-xl">
              <div className="w-11 h-11 md:w-12 md:h-12 rounded-2xl bg-brand flex items-center justify-center mb-4 md:mb-5">
                <HomeIcon className="w-5 h-5 md:w-6 md:h-6" aria-hidden="true" />
              </div>
              <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold leading-tight">
                {isTenant ? t('home.tenantCtaTitle') : t('home.ctaTitle')}
              </h2>
              <p className="text-white/85 mt-3 text-base md:text-lg">
                {isTenant ? t('home.tenantCtaText') : t('home.ctaText')}
              </p>
            </div>
            <Link
              to={isTenant ? '/listings' : user?.role === 'owner' ? '/dashboard/listings/new' : '/register?role=owner'}
              className="btn btn-primary btn-lg shrink-0 w-full md:w-auto justify-center"
            >
              {isTenant ? t('home.tenantCtaButton') : t('home.ctaButton')} <ArrowRight className="w-4 h-4 rtl:rotate-180" />
            </Link>
          </div>
        </div>
      </Reveal>
    </div>
  );
}