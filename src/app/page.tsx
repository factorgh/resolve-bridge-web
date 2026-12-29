'use client';

import Link from 'next/link';
import { FormEvent, useMemo, useState } from 'react';
import {
  ArrowUpRight,
  Banknote,
  Car,
  Check,
  ChevronDown,
  Gauge,
  Home as HomeIcon,
  Landmark,
  ListChecks,
  Menu,
  PiggyBank,
  Search,
  Shield,
  ShoppingBag,
  X,
} from 'lucide-react';
import Footer from './components/Footer';

/* ------------------------------------------------------------------ */
/*  Stakeholder landing page — "Finance, made clearer"                 */
/*  Styled with ResolveBridge app palette (#04080f navy + #10b981      */
/*  emerald), app logo, and shared Footer.                             */
/*  The previous landing page is preserved at /v1 (src/app/v1).        */
/* ------------------------------------------------------------------ */

type Country = 'Ghana' | 'Nigeria' | 'Kenya';

const COUNTRIES: Record<Country, { flag: string; symbol: string }> = {
  Ghana: { flag: '🇬🇭', symbol: 'GH₵' },
  Nigeria: { flag: '🇳🇬', symbol: '₦' },
  Kenya: { flag: '🇰🇪', symbol: 'KSh' },
};

const LOAN_TYPES = [
  { id: 'personal', label: 'Personal loan', compareLabel: 'personal loan', href: '/loans/personal' },
  { id: 'business', label: 'Business financing', compareLabel: 'business financing', href: '/loans/business' },
  { id: 'mortgage', label: 'Mortgage', compareLabel: 'mortgage', href: '/mortgages/home' },
  { id: 'vehicle', label: 'Vehicle financing', compareLabel: 'vehicle financing', href: '/loans/auto' },
] as const;

type LoanTypeId = (typeof LOAN_TYPES)[number]['id'];

const PRODUCTS = [
  { label: 'Personal loans', desc: 'Everyday financial needs', href: '/loans/personal', Icon: Banknote },
  { label: 'Business financing', desc: 'Capital for your business', href: '/loans/business', Icon: Landmark },
  { label: 'Mortgages', desc: 'Buy or build a home', href: '/mortgages/home', Icon: HomeIcon },
  { label: 'Vehicle financing', desc: 'Finance your next vehicle', href: '/loans/auto', Icon: Car },
  { label: 'Insurance', desc: 'Protect what matters', href: '/insurance', Icon: Shield },
  { label: 'Credit profile', desc: 'Understand your credit', href: '/credit', Icon: Gauge },
  { label: 'Savings & investments', desc: 'Explore ways to save', href: '/savings', Icon: PiggyBank },
  { label: 'Buy now, pay later', desc: 'Spread the cost of a purchase', href: '/bnpl', Icon: ShoppingBag },
];

const EXAMPLE_RATES = [
  { label: 'Example A', rate: 22, lowest: true },
  { label: 'Example B', rate: 25, lowest: false },
  { label: 'Example C', rate: 29, lowest: false },
];

const JOURNEY_STEPS = [
  {
    Icon: Search,
    title: 'Tell us what you need',
    text: 'Choose your country, preferred financial product, amount and repayment period.',
  },
  {
    Icon: ListChecks,
    title: 'Compare your options',
    text: 'Review interest rates, estimated repayments, and total borrowing costs side by side.',
  },
  {
    Icon: Check,
    title: 'Proceed when ready',
    text: 'Choose an option and review the lender’s full requirements before applying.',
  },
];

/** Reducing-balance monthly payment: P·r·(1+r)ⁿ / ((1+r)ⁿ − 1) */
function monthlyPayment(principal: number, annualRatePct: number, months: number): number {
  const r = annualRatePct / 100 / 12;
  if (months <= 0 || principal <= 0) return 0;
  if (r === 0) return principal / months;
  const factor = Math.pow(1 + r, months);
  return (principal * r * factor) / (factor - 1);
}

function formatMoney(amount: number, symbol: string): string {
  return `${symbol}${Math.round(amount).toLocaleString('en-US')}`;
}

function parseAmount(value: string): number {
  const parsed = parseFloat(value);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
}

const selectClass =
  'w-full appearance-none rounded-xl border border-slate-200 bg-white px-4 py-3.5 pr-10 text-[15px] font-medium text-slate-900 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20';
const inputClass =
  'w-full rounded-xl border border-slate-200 bg-white px-4 py-3.5 text-[15px] font-medium text-slate-900 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20';
const eyebrowClass = 'text-[13px] font-bold tracking-[0.22em] text-emerald-600';
const headingClass = 'mt-3 text-4xl font-extrabold tracking-tight text-slate-900 sm:text-[44px] sm:leading-[1.1]';

export default function Home() {
  const [country, setCountry] = useState<Country>('Ghana');
  const [mobileOpen, setMobileOpen] = useState(false);

  // Hero "quick estimate" form
  const [loanTypeId, setLoanTypeId] = useState<LoanTypeId>('personal');
  const [heroAmount, setHeroAmount] = useState('25000');
  const [heroMonths, setHeroMonths] = useState('24');

  // The search currently shown in the comparison section
  const [compare, setCompare] = useState<{ loanTypeId: LoanTypeId; amount: number; months: number }>({
    loanTypeId: 'personal',
    amount: 25000,
    months: 24,
  });

  // Standalone calculator
  const [calcAmount, setCalcAmount] = useState('25000');
  const [calcRate, setCalcRate] = useState('24');
  const [calcMonths, setCalcMonths] = useState('24');

  const symbol = COUNTRIES[country].symbol;
  const compareType = LOAN_TYPES.find((t) => t.id === compare.loanTypeId) ?? LOAN_TYPES[0];

  const calculator = useMemo(() => {
    const principal = Math.max(0, parseAmount(calcAmount));
    const annualRate = Math.min(100, Math.max(0, parseFloat(calcRate) || 0));
    const months = Math.min(360, Math.max(1, Math.round(parseFloat(calcMonths) || 0)));
    const monthly = monthlyPayment(principal, annualRate, months);
    return { monthly, total: monthly * months };
  }, [calcAmount, calcRate, calcMonths]);

  const scrollTo = (id: string) =>
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });

  const handleShowOffers = (event?: FormEvent) => {
    event?.preventDefault();
    const amount = parseAmount(heroAmount) || 25000;
    const months = parseAmount(heroMonths) || 24;
    if (!parseAmount(heroAmount)) setHeroAmount('25000');
    setCompare({ loanTypeId, amount, months });
    scrollTo('compare');
  };

  const navLinks = [
    { label: 'Products', href: '#products' },
    { label: 'Compare offers', href: '#compare' },
    { label: 'Calculator', href: '#calculator' },
    { label: 'For institutions', href: '#institutions' },
  ];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* ------------------------- Notice bar ------------------------- */}
      <p className="bg-[#0b121f] px-4 py-2 text-center text-xs font-medium text-slate-300 border-b border-white/5">
        Illustrative financial products, not live offers
      </p>

      {/* --------------------------- Header --------------------------- */}
      <header className="sticky top-0 z-50 border-b border-white/10 bg-[#04080f]/95 backdrop-blur-lg">
        <div className="mx-auto flex h-[72px] w-full max-w-[1240px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <Link href="/" aria-label="ResolveBridge home" className="flex items-center no-underline">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/resolve_logo.png"
              alt="ResolveBridge"
              className="h-9 w-auto object-contain"
              style={{
                filter: 'invert(1) contrast(150%) brightness(1.2)',
                mixBlendMode: 'screen',
              }}
            />
          </Link>

          <nav className="hidden items-center gap-8 lg:flex" aria-label="Primary">
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="text-[14px] font-semibold text-white/75 transition hover:text-white"
              >
                {link.label}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-3">
            {/* Country picker */}
            <div className="relative hidden items-center sm:flex">
              <span className="pointer-events-none absolute left-3.5 text-[15px]" aria-hidden="true">
                {COUNTRIES[country].flag}
              </span>
              <select
                value={country}
                onChange={(e) => setCountry(e.target.value as Country)}
                aria-label="Country"
                className="cursor-pointer appearance-none rounded-xl border border-white/15 bg-white/5 py-2 pl-10 pr-9 text-[13.5px] font-semibold text-white outline-none transition hover:border-white/30 focus:border-emerald-400"
              >
                {(Object.keys(COUNTRIES) as Country[]).map((c) => (
                  <option key={c} value={c} className="bg-[#0b121f] text-white">
                    {c}
                  </option>
                ))}
              </select>
              <ChevronDown
                size={16}
                className="pointer-events-none absolute right-3 text-white/60"
                aria-hidden="true"
              />
            </div>

            <a
              href="#find-financing"
              className="hidden rounded-xl bg-emerald-500 px-5 py-2.5 text-[14px] font-bold text-white shadow-lg shadow-emerald-500/20 transition hover:bg-emerald-600 sm:block"
            >
              Find financing
            </a>

            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={mobileOpen}
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/15 text-white lg:hidden"
            >
              {mobileOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>

        {mobileOpen && (
          <nav className="border-t border-white/10 bg-[#04080f] px-4 py-4 lg:hidden" aria-label="Mobile">
            <div className="flex flex-col gap-1">
              {navLinks.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className="rounded-lg px-3 py-2.5 text-[15px] font-semibold text-white/80 hover:bg-white/5 hover:text-white"
                >
                  {link.label}
                </a>
              ))}
              <a
                href="#find-financing"
                onClick={() => setMobileOpen(false)}
                className="mt-2 rounded-xl bg-emerald-500 px-5 py-3 text-center text-[15px] font-bold text-white"
              >
                Find financing
              </a>
            </div>
          </nav>
        )}
      </header>

      <main>
        {/* ---------------------------- Hero ---------------------------- */}
        <section className="px-4 pb-14 pt-6 sm:px-6 sm:pt-10 lg:px-8 lg:pb-20">
          <div className="relative mx-auto w-full max-w-[1240px] rounded-[28px] bg-[linear-gradient(135deg,#0f172a_0%,#0b121f_55%,#04080f_100%)] px-6 py-12 sm:px-10 lg:px-12 lg:py-10 lg:pr-[480px] border border-white/5 shadow-2xl shadow-slate-900/15">
            {/* Subtle decorative accents */}
            <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-[28px]" aria-hidden="true">
              <div className="absolute -right-24 -top-24 h-80 w-80 rounded-full bg-emerald-500/10 blur-3xl" />
              <div className="absolute -bottom-32 left-1/4 h-72 w-72 rounded-full bg-blue-600/10 blur-3xl" />
            </div>

            <div className="relative z-10 max-w-[540px]">
              <p className="flex items-center gap-3 text-[13px] font-bold tracking-[0.22em] text-emerald-400">
                <span className="h-px w-8 bg-emerald-400" aria-hidden="true" />
                YOUR FINANCIAL MARKETPLACE
              </p>
              <h1 className="mb-0 mt-6 text-[44px] font-extrabold leading-[1.05] tracking-tight text-white sm:text-6xl">
                Better choices.
                <span className="block text-emerald-400">Brighter futures.</span>
              </h1>
              <p className="mt-6 max-w-[480px] text-[17px] leading-relaxed text-slate-300">
                Compare loans, mortgages, insurance and business financing in one place. See the
                costs, understand your options, and choose what works for you.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => handleShowOffers()}
                  className="rounded-xl bg-emerald-500 px-6 py-3.5 text-[15px] font-bold text-white shadow-lg shadow-emerald-500/25 transition hover:bg-emerald-600"
                >
                  Compare loan offers
                </button>
                <a
                  href="#institutions"
                  className="rounded-xl border border-white/25 bg-white/5 px-6 py-3.5 text-[15px] font-bold text-white transition hover:bg-white/10"
                >
                  Partner with us
                </a>
              </div>
              <p className="mt-5 max-w-[420px] text-sm leading-relaxed text-slate-400">
                Explore first. Share your personal information only when you’re ready.
              </p>
            </div>

            {/* Quick-estimate card */}
            <div
              id="find-financing"
              className="relative z-10 mx-auto mt-12 w-full max-w-[440px] scroll-mt-28 rounded-[24px] border border-slate-200/80 bg-white p-6 shadow-2xl shadow-black/30 sm:p-8 lg:absolute lg:right-12 lg:top-1/2 lg:mx-0 lg:mt-0 lg:w-[420px] lg:-translate-y-1/2"
            >
              <div className="flex items-start justify-between gap-3">
                <h2 className="mb-0 text-[28px] font-extrabold leading-tight tracking-tight text-slate-900">
                  Find your
                  <br />
                  financing
                </h2>
                <span className="shrink-0 rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700">
                  Quick estimate
                </span>
              </div>

              <form onSubmit={handleShowOffers} className="mt-7 space-y-5">
                <div>
                  <label htmlFor="hero-product" className="mb-2 block text-sm font-semibold text-slate-700">
                    What are you looking for?
                  </label>
                  <div className="relative">
                    <select
                      id="hero-product"
                      value={loanTypeId}
                      onChange={(e) => setLoanTypeId(e.target.value as LoanTypeId)}
                      className={selectClass}
                    >
                      {LOAN_TYPES.map((t) => (
                        <option key={t.id} value={t.id}>
                          {t.label}
                        </option>
                      ))}
                    </select>
                    <ChevronDown
                      size={18}
                      className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                      aria-hidden="true"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-[1.15fr_1fr] gap-4">
                  <div>
                    <label htmlFor="hero-amount" className="mb-2 block text-sm font-semibold text-slate-700">
                      Loan amount ({symbol})
                    </label>
                    <input
                      id="hero-amount"
                      type="number"
                      min="1"
                      inputMode="numeric"
                      value={heroAmount}
                      onChange={(e) => setHeroAmount(e.target.value)}
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label htmlFor="hero-period" className="mb-2 block text-sm font-semibold text-slate-700">
                      Repayment period
                    </label>
                    <div className="relative">
                      <select
                        id="hero-period"
                        value={heroMonths}
                        onChange={(e) => setHeroMonths(e.target.value)}
                        className={selectClass}
                      >
                        {[6, 12, 24, 36, 48, 60].map((m) => (
                          <option key={m} value={m}>
                            {m} months
                          </option>
                        ))}
                      </select>
                      <ChevronDown
                        size={18}
                        className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                        aria-hidden="true"
                      />
                    </div>
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full rounded-xl bg-emerald-500 py-3.5 text-[16px] font-bold text-white shadow-md shadow-emerald-500/20 transition hover:bg-emerald-600"
                >
                  Show example offers
                </button>
              </form>

              <div className="mt-5 flex items-start gap-3 rounded-xl bg-slate-50 border border-slate-100 p-4">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
                  <Check size={16} strokeWidth={3} aria-hidden="true" />
                </span>
                <p className="leading-snug">
                  <span className="block text-sm font-bold text-slate-900">Privacy comes first</span>
                  <span className="block text-[13px] text-slate-500">
                    No account or identity documents needed to explore.
                  </span>
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* -------------------------- Products -------------------------- */}
        <section id="products" className="scroll-mt-24 px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
          <div className="mx-auto w-full max-w-[1240px]">
            <p className={eyebrowClass}>FIND THE RIGHT PRODUCT</p>
            <h2 className={headingClass}>Money decisions, made simple.</h2>
            <p className="mt-4 text-[17px] leading-relaxed text-slate-600">
              Explore financial products for your next personal or business milestone.
            </p>

            <div className="mt-10 grid gap-5 sm:grid-cols-2">
              {PRODUCTS.map(({ label, desc, href, Icon }) => (
                <Link
                  key={label}
                  href={href}
                  className="group flex items-center gap-5 rounded-2xl border border-slate-200/80 bg-white p-6 transition hover:-translate-y-0.5 hover:border-emerald-500/40 hover:shadow-[0_16px_40px_-16px_rgba(15,23,42,0.18)]"
                >
                  <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 transition group-hover:bg-emerald-500 group-hover:text-white">
                    <Icon size={26} strokeWidth={1.8} aria-hidden="true" />
                  </span>
                  <span>
                    <span className="mb-1 block text-[18px] font-bold text-slate-900">{label}</span>
                    <span className="block text-[15px] text-slate-500">{desc}</span>
                  </span>
                  <ArrowUpRight
                    size={20}
                    className="ml-auto shrink-0 text-emerald-600 opacity-0 transition group-hover:opacity-100"
                    aria-hidden="true"
                  />
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* -------------------------- Compare --------------------------- */}
        <section id="compare" className="scroll-mt-24 bg-slate-100/80 px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
          <div className="mx-auto w-full max-w-[1240px]">
            <div className="flex flex-wrap items-start justify-between gap-6">
              <div>
                <p className={eyebrowClass}>COMPARE WITH CONFIDENCE</p>
                <h2 className={headingClass}>See how loans compare.</h2>
                <p className="mt-4 text-[17px] leading-relaxed text-slate-600">
                  Illustrative {compareType.compareLabel} options for {country} ·{' '}
                  {formatMoney(compare.amount, symbol)} over {compare.months} months.
                </p>
              </div>
              <button
                type="button"
                onClick={() => scrollTo('find-financing')}
                className="rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-[15px] font-semibold text-slate-800 transition hover:border-emerald-500 hover:text-emerald-600"
              >
                Change search
              </button>
            </div>

            <div className="mt-10 grid gap-5 md:grid-cols-3">
              {EXAMPLE_RATES.map((example) => {
                const monthly = monthlyPayment(compare.amount, example.rate, compare.months);
                return (
                  <article
                    key={example.label}
                    className={`flex flex-col rounded-2xl border bg-white p-6 ${
                      example.lowest
                        ? 'border-emerald-500 shadow-[0_16px_40px_-20px_rgba(16,185,129,0.35)] ring-1 ring-emerald-500/20'
                        : 'border-slate-200/80'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
                        <Landmark size={18} aria-hidden="true" />
                      </span>
                      <h3 className="mb-0 text-[17px] font-bold text-slate-900">{example.label}</h3>
                      {example.lowest && (
                        <span className="ml-auto rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
                          Lowest cost
                        </span>
                      )}
                    </div>

                    <p className="mt-6 flex items-baseline gap-2">
                      <span className="text-[40px] font-extrabold leading-none tracking-tight text-slate-900">
                        {example.rate}%
                      </span>
                      <span className="text-sm text-slate-500">annual interest</span>
                    </p>

                    <div className="my-6 border-t border-slate-100" />

                    <div className="mb-8 grid grid-cols-2 gap-4">
                      <div>
                        <p className="mb-1 text-[13px] leading-snug text-slate-500">Monthly repayment</p>
                        <p className="mb-0 text-[17px] font-bold text-slate-900">
                          {formatMoney(monthly, symbol)}
                        </p>
                      </div>
                      <div>
                        <p className="mb-1 text-[13px] leading-snug text-slate-500">Total repayment</p>
                        <p className="mb-0 text-[17px] font-bold text-slate-900">
                          {formatMoney(monthly * compare.months, symbol)}
                        </p>
                      </div>
                    </div>

                    <Link
                      href={compareType.href}
                      className={`mt-auto block rounded-xl py-3.5 text-center text-[15px] font-bold transition ${
                        example.lowest
                          ? 'bg-emerald-500 text-white hover:bg-emerald-600'
                          : 'border border-slate-200 text-slate-800 hover:border-emerald-500 hover:text-emerald-600'
                      }`}
                    >
                      Review estimate
                    </Link>
                  </article>
                );
              })}
            </div>

            <p className="mt-6 max-w-3xl text-sm leading-relaxed text-slate-500">
              Illustrative scenarios only. These are not actual lender quotes or promises of
              approval. Rates and payments exclude fees and use a reducing-balance calculation.
            </p>
          </div>
        </section>

        {/* --------------------------- Journey -------------------------- */}
        <section id="journey" className="scroll-mt-24 px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
          <div className="mx-auto w-full max-w-[1240px]">
            <p className={eyebrowClass}>YOUR JOURNEY</p>
            <h2 className={headingClass}>From searching to deciding.</h2>

            <div className="mt-12 grid gap-10 md:grid-cols-3">
              {JOURNEY_STEPS.map(({ Icon, title, text }) => (
                <div key={title} className="border-t-2 border-slate-200 pt-7">
                  <Icon size={24} className="text-emerald-600" aria-hidden="true" />
                  <h3 className="mb-0 mt-5 text-[22px] font-bold text-slate-900">{title}</h3>
                  <p className="mt-3 text-[16px] leading-relaxed text-slate-600">{text}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ------------------------- Calculator ------------------------- */}
        <section id="calculator" className="scroll-mt-24 px-4 pb-14 sm:px-6 lg:px-8 lg:pb-20">
          <div className="mx-auto grid w-full max-w-[1240px] items-center gap-10 rounded-[28px] border border-slate-200/80 bg-white p-6 sm:p-10 lg:grid-cols-2 lg:p-12 shadow-sm">
            <div>
              <p className={eyebrowClass}>PLAN BEFORE YOU BORROW</p>
              <h2 className={headingClass}>Know what your loan could cost.</h2>
              <p className="mt-5 max-w-[440px] text-[17px] leading-relaxed text-slate-600">
                Change the amount, interest rate or period to estimate your monthly repayment and
                total borrowing cost before making a commitment.
              </p>
              <p className="mt-4 max-w-[440px] text-sm leading-relaxed text-slate-500">
                Estimates are based on a fixed annual reducing-balance rate. Lender fees, taxes
                and insurance are excluded.
              </p>
            </div>

            <div className="rounded-3xl bg-slate-50 border border-slate-200/70 p-6 sm:p-8">
              <div className="space-y-5">
                <div>
                  <label htmlFor="calc-amount" className="mb-2 block text-sm font-semibold text-slate-700">
                    Loan amount ({symbol})
                  </label>
                  <input
                    id="calc-amount"
                    type="number"
                    min="0"
                    inputMode="numeric"
                    value={calcAmount}
                    onChange={(e) => setCalcAmount(e.target.value)}
                    className={inputClass}
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="calc-rate" className="mb-2 block text-sm font-semibold text-slate-700">
                      Annual interest (%)
                    </label>
                    <input
                      id="calc-rate"
                      type="number"
                      min="0"
                      max="100"
                      inputMode="decimal"
                      value={calcRate}
                      onChange={(e) => setCalcRate(e.target.value)}
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label htmlFor="calc-months" className="mb-2 block text-sm font-semibold text-slate-700">
                      Months
                    </label>
                    <input
                      id="calc-months"
                      type="number"
                      min="1"
                      max="360"
                      inputMode="numeric"
                      value={calcMonths}
                      onChange={(e) => setCalcMonths(e.target.value)}
                      className={inputClass}
                    />
                  </div>
                </div>
              </div>

              <div className="mt-6 flex flex-wrap items-end justify-between gap-4 rounded-2xl bg-[#04080f] px-6 py-6">
                <div>
                  <p className="mb-1 text-sm text-slate-400">Estimated monthly payment</p>
                  <p className="mb-0 text-[32px] font-extrabold leading-none text-emerald-400">
                    {formatMoney(calculator.monthly, symbol)}
                  </p>
                </div>
                <div className="text-right">
                  <p className="mb-1 text-sm text-slate-400">Total repayment</p>
                  <p className="mb-0 text-[22px] font-bold leading-none text-white">
                    {formatMoney(calculator.total, symbol)}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ------------------------ Institutions ------------------------ */}
        <section id="institutions" className="scroll-mt-24 px-4 pb-16 sm:px-6 lg:px-8 lg:pb-24">
          <div className="mx-auto flex w-full max-w-[1240px] flex-col gap-8 rounded-[28px] border border-emerald-200/70 bg-emerald-50/70 px-6 py-10 sm:px-10 lg:flex-row lg:items-center lg:justify-between lg:px-14 lg:py-14">
            <div className="max-w-2xl">
              <p className="text-[13px] font-bold tracking-[0.22em] text-emerald-700">
                FOR BANKS, LENDERS AND INSURERS
              </p>
              <h2 className="mb-0 mt-3 text-4xl font-extrabold leading-[1.1] tracking-tight text-slate-900 sm:text-[44px]">
                Connect with your next customers.
              </h2>
              <p className="mt-4 text-[17px] leading-relaxed text-slate-600">
                ResolveBridge connects financial institutions with people and businesses seeking
                suitable financial products.
              </p>
            </div>
            <Link
              href="/contact"
              className="shrink-0 rounded-xl bg-emerald-500 px-7 py-3.5 text-[15px] font-bold text-white shadow-md shadow-emerald-500/20 transition hover:bg-emerald-600"
            >
              Explore partnership
            </Link>
          </div>
        </section>
      </main>

      {/* ------------------------- Shared App Footer ------------------------- */}
      <Footer />
    </div>
  );
}
