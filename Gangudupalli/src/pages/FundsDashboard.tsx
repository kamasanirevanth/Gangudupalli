import React, { useEffect, useMemo, useState } from 'react';
import { Download, RotateCcw, Search, X } from 'lucide-react';
import { DonutChart } from '../components/DonutChart';
import { TeluguPingLoader } from '../components/TeluguPingLoader';
import { useApp } from '../context/AppContext';
import { VoucherRecord } from '../types/panchayat';

const FINANCIAL_YEARS = ['2025-2026', '2024-2025', '2023-2024'];
function readCachedVouchers(key: string): VoucherRecord[] | null {
  try {
    const raw = window.sessionStorage.getItem(key);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as VoucherRecord[]) : null;
  } catch {
    return null;
  }
}

function writeCachedVouchers(key: string, records: VoucherRecord[]) {
  try {
    window.sessionStorage.setItem(key, JSON.stringify(records));
  } catch {
    // Storage can be disabled or full; continue with the fetched records.
  }
}

function amountValue(value: string | number | null | undefined): number {
  const amount = Number.parseFloat(String(value ?? '0').replace(/,/g, '').trim());
  return Number.isFinite(amount) ? amount : 0;
}

function csvCell(value: unknown): string {
  let text = String(value ?? '');
  if (/^[\\u0000-\\u0020]*[=+\\-@]/.test(text)) text = `'${text}`;
  return `"${text.replace(/"/g, '""')}"`;
}

const HERITAGE_CHART_COLORS = [
  '#D97706', '#15803D', '#B91C1C', '#0284C7', '#7C3AED',
  '#EA580C', '#0D9488', '#CA8A04', '#4F46E5', '#BE185D'
];

export const FundsDashboard: React.FC = () => {
  const { language, showToast } = useApp();
  const [fundsByYear, setFundsByYear] = useState<Record<string, VoucherRecord[]>>({});
  const [loading, setLoading] = useState(true);
  const [activeYearModal, setActiveYearModal] = useState<string | null>(null);
  const [vendorFilter, setVendorFilter] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');

  const loadAllFunds = async (bypassCache = false) => {
    setLoading(true);
    const loaded: Record<string, VoucherRecord[]> = {};
    await Promise.all(
      FINANCIAL_YEARS.map(async (year) => {
        const cacheKey = `gp_funds_${year}`;
        if (!bypassCache) {
          const cached = readCachedVouchers(cacheKey);
          if (cached) {
            loaded[year] = cached;
            return;
          }
        }
        try {
          const res = await fetch(`/data/funds_${year.replace('-', '_')}.json`);
          if (res.ok) {
            const json: VoucherRecord[] = await res.json();
            loaded[year] = Array.isArray(json) ? json : [];
            writeCachedVouchers(cacheKey, loaded[year]);
          } else {
            loaded[year] = [];
          }
        } catch {
          loaded[year] = [];
        }
      })
    );
    setFundsByYear(loaded);
    setLoading(false);
  };

  useEffect(() => {
    loadAllFunds(false);
  }, []);

  const modalVouchers = useMemo(() => {
    if (!activeYearModal) return [];
    const list = fundsByYear[activeYearModal] || [];
    return list.filter((v) => {
      const matchesVendor = vendorFilter ? v.vendor === vendorFilter : true;
      const q = searchTerm.toLowerCase();
      const matchesSearch =
        !q ||
        v.vendor.toLowerCase().includes(q) ||
        v.voucherno.toLowerCase().includes(q) ||
        v.voucherdate.includes(q);
      return matchesVendor && matchesSearch;
    });
  }, [activeYearModal, fundsByYear, vendorFilter, searchTerm]);

  const exportCsv = (year: string, rows: VoucherRecord[]) => {
    const header = ['Voucher No', 'Date', 'Vendor', 'Amount', 'Status'].map(csvCell).join(',') + '\r\n';
    const body = rows
      .map((r) => [
        csvCell(r.voucherno),
        csvCell(r.voucherdate),
        csvCell(r.vendor),
        String(amountValue(r.amount)),
        csvCell(r.status)
      ].join(','))
      .join('\r\n');
    const blob = new Blob([header + body], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `gangudupalli_funds_${year}.csv`;
    a.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    showToast(language === 'te' ? 'CSV డౌన్‌లోడ్ పూర్తయింది' : 'CSV exported');
  };

  return (
    <section className="mx-auto max-w-6xl px-4 py-6">
      {/* Hero Banner */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-amber-200/80 bg-gradient-to-r from-[#7C2D12] via-[#9A3412] to-[#B45309] p-6 text-amber-50 shadow-md">
        <div>
          <span className="inline-block rounded-full bg-amber-400/20 px-3 py-0.5 text-xs font-semibold text-amber-200">
            {language === 'te' ? 'పారదర్శక గ్రామ పాలన' : 'Transparent Rural Governance'}
          </span>
          <h2 className="font-heritage mt-1 text-2xl font-bold sm:text-3xl">
            {language === 'te' ? 'పంచాయతీ నిధుల వినియోగం' : 'Panchayat Fund Utilization'}
          </h2>
          <p className="mt-1 text-sm text-amber-100/90">
            {language === 'te'
              ? '15వ ఆర్థిక సంఘం (XVFC) వోచర్లు మరియు ఖర్చుల వివరాలు — చార్ట్ పై క్లిక్ చేసి వివరాలు చూడండి.'
              : '15th Finance Commission (XVFC) vouchers & expenditure — tap any chart slice for breakdown.'}
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            loadAllFunds(true);
            showToast(language === 'te' ? 'డేటా రిఫ్రెష్ అవుతోంది' : 'Refreshing data...');
          }}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-white/15 px-4 py-2 text-sm font-semibold text-white backdrop-blur transition hover:bg-white/25 active:scale-95"
        >
          <RotateCcw className="h-4 w-4" />
          {language === 'te' ? 'కాష్ క్లియర్ చేయండి' : 'Refresh Data'}
        </button>
      </div>

      {/* Ping-aware Telugu Facts Loader */}
      <TeluguPingLoader
        isLoading={loading}
        language={language}
        labelTe="ఆర్థిక సంవత్సర నిధుల వివరాలు లోడ్ అవుతున్నాయి..."
        labelEn="Loading Financial Year fund records..."
      />

      {/* Financial Year Cards Grid */}
      {!loading && (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {FINANCIAL_YEARS.map((year) => {
            const records = fundsByYear[year] || [];
            const total = records.reduce((s, r) => s + amountValue(r.amount), 0);

            const vendorTotals = records.reduce<Record<string, number>>((acc, r) => {
              acc[r.vendor] = (acc[r.vendor] || 0) + amountValue(r.amount);
              return acc;
            }, {});

            const slices = Object.entries(vendorTotals).map(([label, value], i) => ({
              label,
              value,
              color: HERITAGE_CHART_COLORS[i % HERITAGE_CHART_COLORS.length]
            }));

            return (
              <article
                key={year}
                className="heritage-card flex flex-col justify-between rounded-2xl border border-amber-200/80 bg-white p-5 shadow-sm dark:border-stone-800 dark:bg-stone-900"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <h3 className="text-base font-bold text-[#7C2D12] dark:text-amber-300">
                      {language === 'te' ? `ఆర్థిక సంవత్సరం ${year}` : `FY ${year}`}
                    </h3>
                    <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
                      {records.length} {language === 'te' ? 'వోచర్లు' : 'Vouchers'}
                    </span>
                  </div>

                  <div className="mt-4 flex items-center justify-between gap-4">
                    <div>
                      <p className="text-xs font-medium text-stone-500 dark:text-stone-400">
                        {language === 'te' ? 'మొత్తం ఖర్చు' : 'Total Spent'}
                      </p>
                      <p className="mt-0.5 text-2xl font-extrabold text-stone-900 tabular-nums dark:text-white">
                        ₹{total.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                      </p>
                    </div>
                    {slices.length > 0 && (
                      <DonutChart
                        slices={slices}
                        onSelectSlice={(vendor) => {
                          setVendorFilter(vendor);
                          setActiveYearModal(year);
                        }}
                      />
                    )}
                  </div>
                </div>

                <button
                  type="button"
                  disabled={records.length === 0}
                  onClick={() => {
                    setVendorFilter(null);
                    setSearchTerm('');
                    setActiveYearModal(year);
                  }}
                  className="mt-5 min-h-[44px] w-full rounded-xl bg-amber-600 px-4 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-amber-700 active:scale-[0.98] disabled:opacity-40"
                >
                  {language === 'te' ? 'పూర్తి వివరాలు చూడండి' : 'View Full Breakdown'}
                </button>
              </article>
            );
          })}
        </div>
      )}

      {/* Disclaimer Box */}
      <aside className="mt-8 rounded-xl border border-amber-200 bg-amber-50/70 p-4 text-xs leading-relaxed text-amber-950 dark:border-stone-800 dark:bg-stone-900/70 dark:text-stone-300">
        <strong>{language === 'te' ? 'గమనిక:' : 'Disclaimer:'}</strong>{' '}
        {language === 'te'
          ? 'ఈ డ్యాష్‌బోర్డ్ గంగుడుపల్లి గ్రామ పంచాయతీ నిధుల వినియోగంపై పౌరులకు అవగాహన కల్పించడానికి రూపొందించబడింది. అధికారిక ధృవీకరణ కోసం గ్రామ పంచాయతీ కార్యాలయాన్ని సంప్రదించండి.'
          : 'Created independently for citizen awareness on Gangudupalli Panchayat fund utilization. For official records, please verify with the Gram Panchayat office.'}
      </aside>

      {/* Breakdown Modal */}
      {activeYearModal && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 p-0 backdrop-blur-xs sm:items-center sm:p-4"
          onClick={() => setActiveYearModal(null)}
        >
          <div
            className="flex max-h-[88dvh] w-full max-w-4xl flex-col rounded-t-3xl bg-white p-5 shadow-2xl sm:rounded-2xl dark:bg-stone-900"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-stone-200 pb-3 dark:border-stone-800">
              <div>
                <h3 className="text-lg font-bold text-[#7C2D12] dark:text-amber-300">
                  {language === 'te'
                    ? `నిధుల వివరాలు (${activeYearModal})`
                    : `Fund Breakdown (${activeYearModal})`}
                </h3>
                {vendorFilter && (
                  <button
                    type="button"
                    onClick={() => setVendorFilter(null)}
                    className="mt-1 inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-900"
                  >
                    {vendorFilter.split('~')[0]} <X className="h-3 w-3" />
                  </button>
                )}
              </div>
              <button
                type="button"
                aria-label="Close modal"
                onClick={() => setActiveYearModal(null)}
                className="flex h-10 w-10 items-center justify-center rounded-full bg-stone-100 text-stone-700 hover:bg-stone-200 dark:bg-stone-800 dark:text-stone-200"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="my-3 flex flex-wrap gap-2">
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-stone-400" />
                <input
                  type="search"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder={
                    language === 'te' ? 'వెండర్ లేదా వోచర్ నంబర్ వెతకండి...' : 'Search vendor or voucher...'
                  }
                  className="min-h-[42px] w-full rounded-xl border border-stone-300 bg-stone-50 pr-3 pl-9 text-sm outline-none focus:border-amber-600 dark:border-stone-700 dark:bg-stone-800"
                />
              </div>
              <button
                type="button"
                onClick={() => exportCsv(activeYearModal, modalVouchers)}
                className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl bg-emerald-700 px-4 text-xs font-bold text-white hover:bg-emerald-800 active:scale-95"
              >
                <Download className="h-4 w-4" />
                CSV
              </button>
            </div>

            <div className="overflow-auto rounded-xl border border-stone-200 dark:border-stone-800">
              <table className="w-full text-left text-xs sm:text-sm">
                <thead className="sticky top-0 bg-amber-50 text-amber-950 dark:bg-stone-800 dark:text-amber-200">
                  <tr>
                    <th className="p-3">{language === 'te' ? 'వోచర్ నం' : 'Voucher No'}</th>
                    <th className="p-3">{language === 'te' ? 'తేదీ' : 'Date'}</th>
                    <th className="p-3">{language === 'te' ? 'లబ్ధిదారు/ఏజెన్సీ' : 'Vendor'}</th>
                    <th className="p-3 text-right">{language === 'te' ? 'మొత్తం (₹)' : 'Amount (₹)'}</th>
                    <th className="p-3">{language === 'te' ? 'స్థితి' : 'Status'}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100 dark:divide-stone-800">
                  {modalVouchers.map((v) => (
                    <tr key={`${v.v_id}-${v.id}`} className="hover:bg-amber-50/40 dark:hover:bg-stone-800/50">
                      <td className="p-3 font-mono text-xs">{v.voucherno}</td>
                      <td className="p-3 whitespace-nowrap">{v.voucherdate}</td>
                      <td className="p-3 font-medium">{v.vendor.split('~')[0]}</td>
                      <td className="p-3 text-right font-bold tabular-nums">
                        ₹{amountValue(v.amount).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                      </td>
                      <td className="p-3">
                        <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[11px] font-semibold text-emerald-800">
                          {v.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};