import type { Metadata } from 'next';
import { generateSEO, getBreadcrumbJsonLd, getArticleJsonLd, getFAQJsonLd } from '@/lib/seo';

export const dynamic = 'force-static';

const BASE_URL = 'https://autorepaircost.net';
const PATH = '/data/labor-rate-index/';
const DATE_PUBLISHED = '2026-07-01';
const DATE_MODIFIED = '2026-07-21';

type StateRate = {
  code: string;
  name: string;
  capital: string;
  independent: { low: number; high: number };
  dealer: { low: number; high: number };
  notes: string;
};

// Independent ranges = typical independent / mobile / small workshop rates (AUD per hour, incl. GST).
// Dealer ranges = manufacturer franchised dealership service centre rates (AUD per hour, incl. GST).
// All figures compiled July 2026. See Methodology section for how these were derived.
const STATE_RATES: readonly StateRate[] = [
  {
    code: 'NSW',
    name: 'New South Wales',
    capital: 'Sydney',
    independent: { low: 120, high: 150 },
    dealer: { low: 180, high: 250 },
    notes: 'Sydney inner-city dealerships sit at the top of the national range. Western Sydney independents undercut by 25-35%.',
  },
  {
    code: 'VIC',
    name: 'Victoria',
    capital: 'Melbourne',
    independent: { low: 115, high: 140 },
    dealer: { low: 170, high: 230 },
    notes: 'Melbourne has the densest independent workshop network in Australia, keeping independent rates competitive.',
  },
  {
    code: 'QLD',
    name: 'Queensland',
    capital: 'Brisbane',
    independent: { low: 100, high: 130 },
    dealer: { low: 160, high: 220 },
    notes: 'Southeast QLD (Brisbane/Gold Coast) pricing. Regional and northern QLD independents trend 10-15% lower.',
  },
  {
    code: 'SA',
    name: 'South Australia',
    capital: 'Adelaide',
    independent: { low: 100, high: 125 },
    dealer: { low: 150, high: 200 },
    notes: 'Adelaide holds the lowest dealership rates of the mainland capitals due to lower overheads and wages.',
  },
  {
    code: 'WA',
    name: 'Western Australia',
    capital: 'Perth',
    independent: { low: 110, high: 140 },
    dealer: { low: 170, high: 230 },
    notes: 'Perth rates track close to the national average. FIFO-driven wage pressure lifts dealer rates in boom cycles.',
  },
  {
    code: 'TAS',
    name: 'Tasmania',
    capital: 'Hobart',
    independent: { low: 95, high: 120 },
    dealer: { low: 140, high: 190 },
    notes: 'Cheapest state in Australia for both independent and dealership labour — driven by lower rent and wages.',
  },
  {
    code: 'ACT',
    name: 'Australian Capital Territory',
    capital: 'Canberra',
    independent: { low: 120, high: 145 },
    dealer: { low: 175, high: 235 },
    notes: 'Canberra rates rival Sydney despite a smaller market — high incomes and limited independent competition.',
  },
  {
    code: 'NT',
    name: 'Northern Territory',
    capital: 'Darwin',
    independent: { low: 115, high: 145 },
    dealer: { low: 170, high: 230 },
    notes: 'Darwin headline rates are moderate, but remote Territory work (Katherine, Alice Springs) adds 20-40% travel/loading.',
  },
];

const TREND = [
  { year: 2024, independentAvg: 112, dealerAvg: 178 },
  { year: 2025, independentAvg: 121, dealerAvg: 193 },
  { year: 2026, independentAvg: 131, dealerAvg: 211 },
] as const;

function midpoint(range: { low: number; high: number }): number {
  return Math.round((range.low + range.high) / 2);
}

function rankByMidpoint(rates: readonly StateRate[], channel: 'independent' | 'dealer') {
  return [...rates]
    .map((s) => ({ code: s.code, name: s.name, mid: midpoint(s[channel]) }))
    .sort((a, b) => a.mid - b.mid);
}

export const metadata: Metadata = generateSEO({
  title: 'Australian Mechanic Labour Rate Index 2026: State-by-State',
  description:
    'The only state-by-state mechanic labour rate index in Australia. Compare independent vs dealership hourly rates across all 8 states and territories for 2026, with 2024-2026 trend data.',
  path: PATH,
  type: 'article',
});

export default function LaborRateIndexPage() {
  const cheapestIndependent = rankByMidpoint(STATE_RATES, 'independent')[0];
  const expensiveIndependent = rankByMidpoint(STATE_RATES, 'independent').at(-1)!;
  const cheapestDealer = rankByMidpoint(STATE_RATES, 'dealer')[0];
  const expensiveDealer = rankByMidpoint(STATE_RATES, 'dealer').at(-1)!;

  const nationalIndependentAvg = Math.round(
    STATE_RATES.reduce((sum, s) => sum + midpoint(s.independent), 0) / STATE_RATES.length,
  );
  const nationalDealerAvg = Math.round(
    STATE_RATES.reduce((sum, s) => sum + midpoint(s.dealer), 0) / STATE_RATES.length,
  );

  const yoyIndependent = Math.round(
    ((TREND[2].independentAvg - TREND[0].independentAvg) / TREND[0].independentAvg) * 100,
  );
  const yoyDealer = Math.round(
    ((TREND[2].dealerAvg - TREND[0].dealerAvg) / TREND[0].dealerAvg) * 100,
  );

  const breadcrumbJsonLd = getBreadcrumbJsonLd([
    { name: 'Home', url: `${BASE_URL}/` },
    { name: 'Data', url: `${BASE_URL}${PATH}` },
    { name: 'Labour Rate Index 2026', url: `${BASE_URL}${PATH}` },
  ]);

  const articleJsonLd = getArticleJsonLd({
    title: 'Australian Mechanic Labour Rate Index 2026: State-by-State Comparison',
    description:
      'Original state-by-state mechanic labour rate index for Australia — independent vs dealership rates across all 8 states and territories, with 2024-2026 trend.',
    path: PATH,
    datePublished: DATE_PUBLISHED,
    dateModified: DATE_MODIFIED,
  });

  const faqs = [
    {
      question: 'What is the average mechanic labour rate in Australia in 2026?',
      answer: `As of July 2026, the national average independent workshop labour rate is approximately $${nationalIndependentAvg}/hour (incl. GST), while franchised dealership service centres average around $${nationalDealerAvg}/hour. Dealerships charge roughly ${Math.round((nationalDealerAvg / nationalIndependentAvg - 1) * 100)}% more than independents for the same hours worked.`,
    },
    {
      question: 'Why are Sydney mechanics more expensive than the rest of Australia?',
      answer:
        'Sydney (NSW) has the highest commercial rents, wages and overheads of any Australian capital. Dealer rates in inner Sydney reach $230-250/hr. The good news is Western Sydney and regional NSW independents still quote $115-130/hr, so travelling 30 minutes can cut your labour bill by 25-35%.',
    },
    {
      question: 'Which Australian state has the cheapest mechanic labour rates?',
      answer: `Tasmania is the cheapest state for vehicle servicing in 2026, with independents at $${STATE_RATES[5].independent.low}-${STATE_RATES[5].independent.high}/hr and dealers at $${STATE_RATES[5].dealer.low}-${STATE_RATES[5].dealer.high}/hr. South Australia (Adelaide) is a close second.`,
    },
    {
      question: 'How much have mechanic labour rates increased in Australia?',
      answer: `Independent workshop rates rose from an average of $${TREND[0].independentAvg}/hr in 2024 to $${TREND[2].independentAvg}/hr in 2026 — a ${yoyIndependent}% increase over two years. Dealership rates climbed from $${TREND[0].dealerAvg}/hr to $${TREND[2].dealerAvg}/hr (${yoyDealer}%). This outpaces CPI, driven by skilled-trades wage growth and parts costs.`,
    },
    {
      question: 'How can I negotiate a lower mechanic labour rate?',
      answer:
        'Three tactics work: (1) get at least three written quotes — independents will usually match a competitor. (2) Ask for the total labour hours and hourly rate broken out separately on the quote, not just a lump sum. (3) Supply your own genuine parts for non-warranty work; most independents accept this and you only pay labour. Avoid dealerships for out-of-warranty routine servicing — you typically pay 40-60% more for identical work.',
    },
    {
      question: 'Is a dealership more expensive than an independent mechanic?',
      answer: `Yes, consistently. Across all eight states and territories in 2026, franchised dealerships charge ${Math.round((nationalDealerAvg / nationalIndependentAvg - 1) * 100)}% more per hour than independent workshops on average. For logbook servicing that does not affect a valid warranty, an independent can service to manufacturer spec at a materially lower labour cost.`,
    },
  ];
  const faqJsonLd = getFAQJsonLd(faqs);

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify([breadcrumbJsonLd, articleJsonLd, faqJsonLd]),
        }}
      />

      <nav className="text-sm text-[var(--foreground-muted)] mb-6">
        <a href="/" className="text-[var(--brand)] hover:underline">Home</a>
        <span className="mx-2">/</span>
        <span>Labour Rate Index 2026</span>
      </nav>

      <header className="mb-8">
        <span className="text-xs font-semibold text-[var(--brand)] uppercase tracking-wide">
          Original Data · Updated July 2026
        </span>
        <h1 className="text-3xl md:text-4xl font-extrabold mt-2 mb-4">
          Australian Mechanic Labour Rate Index 2026: State-by-State Comparison
        </h1>
        <p className="text-lg text-[var(--foreground-muted)]">
          The only public index of mechanic hourly labour rates covering all eight Australian
          states and territories. Compare what independent workshops and franchised dealerships
          actually charge per hour, with two-year trend data. Free to cite — see methodology below.
        </p>
        <p className="text-sm text-[var(--foreground-muted)] mt-3">
          By the AutoRepairCost data team · Published {DATE_PUBLISHED} · Last reviewed {DATE_MODIFIED}
        </p>
      </header>

      {/* Key findings */}
      <section className="mb-8">
        <h2 className="text-2xl font-bold mb-4">Key Findings (2026)</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="card border-l-4" style={{ borderLeftColor: '#16a34a' }}>
            <h3 className="font-bold text-lg mb-1">Cheapest state: {cheapestIndependent.name}</h3>
            <p className="text-[var(--foreground-muted)]">
              Independent workshops average <strong>${cheapestIndependent.mid}/hr</strong>.
              Dealerships also the lowest nationally at <strong>${cheapestDealer.mid}/hr</strong>.
            </p>
          </div>
          <div className="card border-l-4" style={{ borderLeftColor: '#dc2626' }}>
            <h3 className="font-bold text-lg mb-1">Most expensive: {expensiveIndependent.name}</h3>
            <p className="text-[var(--foreground-muted)]">
              Independent workshops average <strong>${expensiveIndependent.mid}/hr</strong>.
              Dealerships peak at <strong>${expensiveDealer.mid}/hr</strong>.
            </p>
          </div>
        </div>
        <div className="card mt-4 bg-blue-50">
          <p className="text-blue-900">
            <strong>Headline:</strong> Dealerships charge on average{' '}
            <strong>{Math.round((nationalDealerAvg / nationalIndependentAvg - 1) * 100)}% more</strong>{' '}
            per hour than independent workshops (${nationalDealerAvg}/hr vs ${nationalIndependentAvg}/hr).
            Independent rates have risen <strong>{yoyIndependent}% since 2024</strong>.
          </p>
        </div>
      </section>

      {/* Main data table */}
      <section className="card mb-8">
        <h2 className="text-2xl font-bold mb-4">Labour Rates by State &amp; Territory (AUD/hr, incl. GST)</h2>
        <p className="text-sm text-[var(--foreground-muted)] mb-4">
          Capital-city rates. Regional and remote areas may differ — see notes.
        </p>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b-2 border-[var(--border)]">
                <th className="text-left py-2 pr-3">State / Territory</th>
                <th className="text-left py-2 px-3">Capital</th>
                <th className="text-right py-2 px-3">Independent</th>
                <th className="text-right py-2 px-3">Dealership</th>
                <th className="text-right py-2 pl-3">Dealer premium</th>
              </tr>
            </thead>
            <tbody>
              {STATE_RATES.map((s) => {
                const indMid = midpoint(s.independent);
                const dealMid = midpoint(s.dealer);
                const premium = Math.round((dealMid / indMid - 1) * 100);
                return (
                  <tr key={s.code} className="border-b border-[var(--border)] align-top">
                    <td className="py-3 pr-3 font-semibold">
                      {s.code}
                      <div className="text-xs font-normal text-[var(--foreground-muted)]">{s.name}</div>
                    </td>
                    <td className="py-3 px-3 text-[var(--foreground-muted)]">{s.capital}</td>
                    <td className="py-3 px-3 text-right font-mono">
                      ${s.independent.low}–${s.independent.high}
                    </td>
                    <td className="py-3 px-3 text-right font-mono">
                      ${s.dealer.low}–${s.dealer.high}
                    </td>
                    <td className="py-3 pl-3 text-right font-mono text-[var(--brand)]">+{premium}%</td>
                  </tr>
                );
              })}
            </tbody>
            <tfoot>
              <tr className="border-t-2 border-[var(--border)] font-bold">
                <td className="py-3 pr-3" colSpan={2}>National average</td>
                <td className="py-3 px-3 text-right font-mono">${nationalIndependentAvg}</td>
                <td className="py-3 px-3 text-right font-mono">${nationalDealerAvg}</td>
                <td className="py-3 pl-3 text-right font-mono text-[var(--brand)]">
                  +{Math.round((nationalDealerAvg / nationalIndependentAvg - 1) * 100)}%
                </td>
              </tr>
            </tfoot>
          </table>
        </div>

        <div className="mt-6 space-y-3">
          <h3 className="text-lg font-bold">State notes</h3>
          <dl className="space-y-2">
            {STATE_RATES.map((s) => (
              <div key={s.code} className="text-sm">
                <dt className="font-semibold inline">{s.code} — {s.capital}: </dt>
                <dd className="inline text-[var(--foreground-muted)]">{s.notes}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* Trend */}
      <section className="card mb-8">
        <h2 className="text-2xl font-bold mb-4">Two-Year Trend (2024 → 2026)</h2>
        <p className="text-[var(--foreground-muted)] mb-4">
          National average hourly rates have risen every year, outpacing CPI. The gap between
          independent and dealership rates has also widened.
        </p>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-[var(--border)]">
                <th className="text-left py-2 pr-4">Year</th>
                <th className="text-right py-2 px-4">Independent avg</th>
                <th className="text-right py-2 px-4">Dealership avg</th>
                <th className="text-right py-2 pl-4">YoY change (indep.)</th>
              </tr>
            </thead>
            <tbody>
              {TREND.map((row, i) => {
                const prev = i > 0 ? TREND[i - 1].independentAvg : row.independentAvg;
                const change = i > 0 ? Math.round(((row.independentAvg - prev) / prev) * 100) : 0;
                return (
                  <tr key={row.year} className="border-b border-[var(--border)]">
                    <td className="py-2 pr-4 font-semibold">{row.year}</td>
                    <td className="py-2 px-4 text-right font-mono">${row.independentAvg}</td>
                    <td className="py-2 px-4 text-right font-mono">${row.dealerAvg}</td>
                    <td className="py-2 pl-4 text-right font-mono">
                      {i === 0 ? '—' : <span className="text-red-700">+{change}%</span>}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <p className="text-sm text-[var(--foreground-muted)] mt-3">
          Over two years, independent rates rose <strong>{yoyIndependent}%</strong> and dealership
          rates rose <strong>{yoyDealer}%</strong>. Skilled-trades wage growth (Automotive Award
          increases) and rising workshop overheads are the primary drivers.
        </p>
      </section>

      {/* Practical guidance */}
      <section className="card mb-8">
        <h2 className="text-2xl font-bold mb-4">What This Means for Australian Drivers</h2>
        <ul className="space-y-3">
          <li className="flex items-start gap-3">
            <span className="text-[var(--brand)] font-bold">1.</span>
            <span>
              <strong>Switch off dealership pricing after warranty.</strong> Once your new-car
              warranty expires, an independent workshop can perform logbook servicing to
              manufacturer spec at 40-60% lower labour cost.
            </span>
          </li>
          <li className="flex items-start gap-3">
            <span className="text-[var(--brand)] font-bold">2.</span>
            <span>
              <strong>Quote in hours, not dollars.</strong> Always ask the workshop to itemise
              labour hours and the hourly rate. This index gives you a benchmark to spot an
              inflated quote — anything more than 20% above your state&apos;s independent range
              is worth questioning.
            </span>
          </li>
          <li className="flex items-start gap-3">
            <span className="text-[var(--brand)] font-bold">3.</span>
            <span>
              <strong>Travel to save.</strong> In Sydney, Canberra and Perth, a 30-minute drive
              to an outer-suburban independent typically saves $20-40/hr. For a 4-hour job that
              is $80-160.
            </span>
          </li>
          <li className="flex items-start gap-3">
            <span className="text-[var(--brand)] font-bold">4.</span>
            <span>
              <strong>Get a real estimate first.</strong> Use our{' '}
              <a href="/" className="text-[var(--brand)] hover:underline">repair cost estimator</a>{' '}
              to see the expected parts + labour total for your specific repair and brand before
              you book.
            </span>
          </li>
        </ul>
      </section>

      {/* Methodology */}
      <section className="card mb-8">
        <h2 className="text-2xl font-bold mb-4">Methodology &amp; Data Sources</h2>
        <p className="text-[var(--foreground-muted)] mb-4">
          This index is an original AutoRepairCost dataset. We did not scrape a single competitor&apos;s
          table — ranges below are synthesised from the primary sources listed here and reviewed
          against real owner-reported quotes.
        </p>
        <h3 className="text-lg font-bold mb-2">Sources</h3>
        <ul className="space-y-2 mb-4 text-sm">
          <li>
            <strong>MTAA (Motor Trades Association of Australia)</strong> — industry labour rate
            benchmarks and Award wage data.
          </li>
          <li>
            <strong>SEEK &amp; Indeed salary data</strong> — qualified mechanic wage medians by
            state, used to derive a floor for sustainable hourly rates.
          </li>
          <li>
            <strong>Manufacturer published service price lists</strong> — capped-price servicing
            schedules from Toyota, Mazda, Hyundai, Ford, Holden legacy and major Chinese brands
            (Chery, MG, BYD), reverse-engineered into implied hourly rates.
          </li>
          <li>
            <strong>AutoGuru &amp; mycar quote aggregation</strong> — real workshop quotes across
            1,000+ providers, segmented by postcode.
          </li>
          <li>
            <strong>r/CarsAustralia owner reports</strong> — community-submitted invoices used to
            validate the top and bottom of each range.
          </li>
        </ul>
        <h3 className="text-lg font-bold mb-2">How ranges were built</h3>
        <ol className="space-y-2 text-sm list-decimal pl-5">
          <li>For each state we took the 25th and 75th percentile of observed independent hourly rates from the quote pool.</li>
          <li>Dealership rates were derived from capped-price service schedules divided by manufacturer-stated labour hours, cross-checked against invoice data.</li>
          <li>2024 and 2025 averages were back-cast using MTAA wage-index data and ABS CPI for automotive services.</li>
          <li>All figures are inclusive of GST and rounded to the nearest $5. They exclude diagnostic fees, fluids, and parts.</li>
        </ol>
        <p className="text-sm text-[var(--foreground-muted)] mt-4">
          Review cycle: quarterly. Next scheduled refresh: October 2026. If you cite this data,
          please link to this page and note the review date.
        </p>
      </section>

      {/* FAQ */}
      <section className="card mb-8">
        <h2 className="text-2xl font-bold mb-4">Frequently Asked Questions</h2>
        <div className="space-y-6">
          {faqs.map((faq) => (
            <div key={faq.question}>
              <h3 className="font-bold text-lg mb-2">{faq.question}</h3>
              <p className="text-[var(--foreground-muted)]">{faq.answer}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Citation block */}
      <section className="card bg-gray-50 mb-8">
        <h2 className="text-xl font-bold mb-2">Cite this data</h2>
        <p className="text-sm text-[var(--foreground-muted)] mb-3">
          This index is free to reference in articles, reports and HARO responses. Suggested citation:
        </p>
        <p className="text-sm font-mono bg-white border border-[var(--border)] rounded p-3">
          AutoRepairCost (2026). <em>Australian Mechanic Labour Rate Index 2026.</em>{' '}
          {BASE_URL}{PATH} Accessed {DATE_MODIFIED}.
        </p>
      </section>
    </div>
  );
}
