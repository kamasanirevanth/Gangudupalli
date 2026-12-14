import React, { useEffect, useMemo, useState } from 'react';
import {
  CalendarDays,
  ChevronDown,
  Download,
  FileText,
  Info,
  RotateCcw,
  Search,
  Wallet,
  X
} from 'lucide-react';
import { DonutChart } from '../components/DonutChart';
import { TeluguPingLoader } from '../components/TeluguPingLoader';
import { useApp } from '../context/AppContext';
import { INITIAL_SARPANCH_RECORDS } from '../data/sarpanchRecords';
import { VoucherRecord } from '../types/panchayat';

interface FinancialYear {
  key: string;
  label: string;
  startYear: number;
  endYear: number;
  fileName: string;
}

interface SarpanchTermGroup {
  id: string;
  year: number;
  name: string;
  financialYears: FinancialYear[];
}

const FINANCIAL_YEARS_PER_TERM = 5;

const TERM_GROUPS: SarpanchTermGroup[] = INITIAL_SARPANCH_RECORDS.map((record) => ({
  id: record.id,
  year: record.year,
  name: record.name,
  financialYears: Array.from({ length: FINANCIAL_YEARS_PER_TERM }, (_, index) => {
    const startYear = record.year + index;
    const endYear = startYear + 1;
    return {
      key: `${startYear}-${endYear}`,
      label: `${startYear}-${String(endYear).slice(-2)}`,
      startYear,
      endYear,
      fileName: `${startYear}_${endYear}`
    };
  })
}));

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

function formatCurrency(value: number): string {
  return `₹${value.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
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
  const isTelugu = language === 'te';
  const allFinancialYears = useMemo(
    () => TERM_GROUPS.flatMap((term) => term.financialYears),
    []
  );

  const [fundsByYear, setFundsByYear] = useState<Record<string, VoucherRecord[]>>({});
  const [yearAvailability, setYearAvailability] = useState<Record<string, boolean>>({});
  const [loading, setLoading] = useState(true);
  const [expandedTerm, setExpandedTerm] = useState<string>('2021');
  const [activeYearModal, setActiveYearModal] = useState<FinancialYear | null>(null);
  const [vendorFilter, setVendorFilter] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');

  const loadAllFunds = async (bypassCache = false) => {
    setLoading(true);
    const loaded: Record<string, VoucherRecord[]> = {};
    const availability: Record<string, boolean> = {};

    await Promise.all(
      allFinancialYears.map(async (year) => {
        const cacheKey = `gp_funds_v2_${year.key}`;
        if (!bypassCache) {
          const cached = readCachedVouchers(cacheKey);
          if (cached !== null) {
            loaded[year.key] = cached;
            availability[year.key] = true;
            return;
          }
        }

        try {
          const response = await fetch(`/data/funds_${year.fileName}.json`);
          if (!response.ok) {
            loaded[year.key] = [];
            availability[year.key] = false;
            return;
          }

          const json: unknown = await response.json();
          loaded[year.key] = Array.isArray(json) ? (json as VoucherRecord[]) : [];
          availability[year.key] = true;
          writeCachedVouchers(cacheKey, loaded[year.key]);
        } catch {
          loaded[year.key] = [];
          availability[year.key] = false;
        }
      })
    );

    setFundsByYear(loaded);
    setYearAvailability(availability);
    setLoading(false);
  };

  useEffect(() => {
    void loadAllFunds();
  }, []);

  const modalVouchers = useMemo(() => {
    if (!activeYearModal) return [];
    const list = fundsByYear[activeYearModal.key] || [];
    const query = searchTerm.trim().toLowerCase();

    return list.filter((voucher) => {
      const vendor = String(voucher.vendor ?? '');
      const voucherNo = String(voucher.voucherno ?? '');
      const voucherDate = String(voucher.voucherdate ?? '');
      const matchesVendor = vendorFilter ? vendor === vendorFilter : true;
      const matchesSearch =
        !query ||
        vendor.toLowerCase().includes(query) ||
        voucherNo.toLowerCase().includes(query) ||
        voucherDate.toLowerCase().includes(query);
      return matchesVendor && matchesSearch;
    });
  }, [activeYearModal, fundsByYear, vendorFilter, searchTerm]);

  const exportCsv = (year: FinancialYear, rows: VoucherRecord[]) => {
    const header = ['Voucher No', 'Date', 'Vendor', 'Amount', 'Status'].map(csvCell).join(',') + '\\r\\n';
    const body = rows
      .map((record) => [
        csvCell(record.voucherno),
        csvCell(record.voucherdate),
        csvCell(record.vendor),
        String(amountValue(record.amount)),
        csvCell(record.status)
      ].join(','))
      .join('\\r\\n');
    const blob = new Blob([header + body], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `gangudupalli_funds_${year.key}.csv`;
    anchor.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    showToast(isTelugu ? 'CSV డౌన్‌లోడ్ పూర్తయింది' : 'CSV exported');
  };

  const openBreakdown = (year: FinancialYear, vendor: string | null = null) => {
    setVendorFilter(vendor);
    setSearchTerm('');
    setActiveYearModal(year);
  };

  const totalRecordedSpend = Object.values(fundsByYear)
    .flat()
    .reduce((sum, record) => sum + amountValue(record.amount), 0);
  const totalVoucherLines = Object.values(fundsByYear).reduce(
    (sum, records) => sum + records.length,
    0
  );
  const availableYearCount = Object.values(yearAvailability).filter(Boolean).length;

  return (
    <section className="mx-auto max-w-6xl px-4 py-6">
      <div className="mb-6 rounded-2xl border border-amber-200/80 bg-gradient-to-r from-[#7C2D12] via-[#9A3412] to-[#B45309] p-6 text-amber-50 shadow-md">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="max-w-3xl">
            <span className="inline-block rounded-full bg-amber-400/20 px-3 py-0.5 text-xs font-semibold text-amber-200">
              {isTelugu ? 'పారదర్శక గ్రామ పాలన' : 'Transparent Rural Governance'}
            </span>
            <h2 className="font-heritage mt-2 text-2xl font-bold sm:text-3xl">
              {isTelugu ? 'సర్పంచ్ పదవీకాలం వారీగా పంచాయతీ నిధులు' : 'Term-wise Panchayat Funds'}
            </h2>
            <p className="mt-1 max-w-2xl text-sm leading-relaxed text-amber-100/90">
              {isTelugu
                ? 'ప్రతి సర్పంచ్ చరిత్ర నమోదుకు ఐదు ఆర్థిక సంవత్సరాల నిధుల వినియోగం. ఆర్థిక సంవత్సరం కార్డును ఎంచుకుని వోచర్ వివరాలు చూడండి.'
                : 'Explore five financial years under each Sarpanch history entry. Select a financial year to inspect voucher-level expenditure.'}
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              void loadAllFunds(true);
              showToast(isTelugu ? 'డేటా రిఫ్రెష్ అవుతోంది' : 'Refreshing fund records...');
            }}
            className="inline-flex min-h-[44px] shrink-0 items-center gap-2 rounded-xl bg-white/15 px-4 py-2 text-sm font-semibold text-white backdrop-blur transition hover:bg-white/25 active:scale-95"
          >
            <RotateCcw className="h-4 w-4" />
            {isTelugu ? 'డేటా రిఫ్రెష్' : 'Refresh Data'}
          </button>
        </div>

        {!loading && (
          <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="rounded-xl border border-white/15 bg-white/10 p-3">
              <div className="flex items-center gap-2 text-xs text-amber-100">
                <Wallet className="h-4 w-4" />
                {isTelugu ? 'లభ్యమైన రికార్డుల ఖర్చు' : 'Recorded expenditure'}
              </div>
              <p className="mt-1 text-xl font-extrabold tabular-nums">
                {formatCurrency(totalRecordedSpend)}
              </p>
            </div>
            <div className="rounded-xl border border-white/15 bg-white/10 p-3">
              <div className="flex items-center gap-2 text-xs text-amber-100">
                <FileText className="h-4 w-4" />
                {isTelugu ? 'వోచర్ లైన్లు' : 'Voucher lines'}
              </div>
              <p className="mt-1 text-xl font-extrabold tabular-nums">
                {totalVoucherLines.toLocaleString('en-IN')}
              </p>
            </div>
            <div className="rounded-xl border border-white/15 bg-white/10 p-3">
              <div className="flex items-center gap-2 text-xs text-amber-100">
                <CalendarDays className="h-4 w-4" />
                {isTelugu ? 'డేటా ఉన్న ఆర్థిక సంవత్సరాలు' : 'Financial years with data'}
              </div>
              <p className="mt-1 text-xl font-extrabold tabular-nums">
                {availableYearCount} / {allFinancialYears.length}
              </p>
            </div>
          </div>
        )}
      </div>

      <TeluguPingLoader
        isLoading={loading}
        language={language}
        labelTe="ఆర్థిక సంవత్సర నిధుల వివరాలు లోడ్ అవుతున్నాయి..."
        labelEn="Loading term-wise financial year records..."
      />

      {!loading && (
        <div className="space-y-4">
          {TERM_GROUPS.map((term) => {
            const isExpanded = expandedTerm === term.id;
            const termRecords = term.financialYears.flatMap(
              (year) => fundsByYear[year.key] || []
            );
            const termTotal = termRecords.reduce(
              (sum, record) => sum + amountValue(record.amount),
              0
            );
            const termVoucherCount = termRecords.length;
            const availableCount = term.financialYears.filter(
              (year) => yearAvailability[year.key]
            ).length;

            return (
              <article
                key={term.id}
                className="overflow-hidden rounded-2xl border border-amber-200/80 bg-white shadow-sm dark:border-stone-800 dark:bg-stone-900"
              >
                <button
                  type="button"
                  aria-expanded={isExpanded}
                  aria-controls={`fund-term-${term.id}`}
                  onClick={() => setExpandedTerm(isExpanded ? '' : term.id)}
                  className="flex min-h-[88px] w-full flex-wrap items-center justify-between gap-4 p-4 text-left transition hover:bg-amber-50/60 sm:p-5 dark:hover:bg-stone-800/60"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300">
                      <CalendarDays className="h-5 w-5" />
                    </span>
                    <span className="min-w-0">
                      <span className="block text-xs font-semibold uppercase tracking-wide text-stone-500 dark:text-stone-400">
                        {isTelugu ? 'సర్పంచ్ చరిత్ర నమోదు' : 'Sarpanch history entry'} · {term.year}
                      </span>
                      <span className="mt-0.5 block truncate text-lg font-bold text-[#7C2D12] dark:text-amber-300">
                        {term.name}
                      </span>
                      <span className="mt-0.5 block text-xs text-stone-500 dark:text-stone-400">
                        {isTelugu ? '5 ఆర్థిక సంవత్సరాలు' : '5 financial years'}
                      </span>
                    </span>
                  </div>

                  <div className="flex w-full items-center justify-between gap-3 sm:w-auto sm:justify-end">
                    <div className="text-left sm:text-right">
                      <p className="text-sm font-bold text-stone-900 dark:text-white">
                        {availableCount > 0 ? formatCurrency(termTotal) : '—'}
                      </p>
                      <p className="text-xs text-stone-500 dark:text-stone-400">
                        {termVoucherCount.toLocaleString('en-IN')} {isTelugu ? 'వోచర్లు' : 'voucher lines'} · {availableCount}/5 {isTelugu ? 'FY డేటా' : 'FY files'}
                      </p>
                    </div>
                    <ChevronDown
                      className={`h-5 w-5 shrink-0 text-stone-500 transition-transform duration-200 ${isExpanded ? 'rotate-180' : ''}`}
                    />
                  </div>
                </button>

                {isExpanded && (
                  <div id={`fund-term-${term.id}`} className="border-t border-amber-100 p-4 sm:p-5 dark:border-stone-800">
                    <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <h3 className="text-sm font-bold text-stone-800 dark:text-stone-100">
                          {isTelugu ? 'ఆర్థిక సంవత్సరాల వారీ వివరాలు' : 'Financial year breakdown'}
                        </h3>
                        <p className="mt-0.5 text-xs text-stone-500 dark:text-stone-400">
                          {isTelugu ? 'ప్రతి కార్డులోని వివరాలను తెరవడానికి ఎంచుకోండి.' : 'Choose an available year to view its voucher details.'}
                        </p>
                      </div>
                      <span className="rounded-full bg-stone-100 px-3 py-1 text-xs font-semibold text-stone-600 dark:bg-stone-800 dark:text-stone-300">
                        {availableCount} / 5 {isTelugu ? 'అందుబాటులో' : 'available'}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
                      {term.financialYears.map((year) => {
                        const records = fundsByYear[year.key] || [];
                        const isAvailable = Boolean(yearAvailability[year.key]);
                        const total = records.reduce(
                          (sum, record) => sum + amountValue(record.amount),
                          0
                        );
                        const vendorTotals = records.reduce<Record<string, number>>((acc, record) => {
                          const vendor = String(record.vendor ?? 'Unknown');
                          acc[vendor] = (acc[vendor] || 0) + amountValue(record.amount);
                          return acc;
                        }, {});
                        const slices = Object.entries(vendorTotals).map(([label, value], index) => ({
                          label,
                          value,
                          color: HERITAGE_CHART_COLORS[index % HERITAGE_CHART_COLORS.length]
                        }));

                        return (
                          <div
                            key={year.key}
                            className={`flex min-w-0 flex-col rounded-xl border p-4 ${isAvailable
                              ? 'border-emerald-200 bg-white dark:border-emerald-900/70 dark:bg-stone-950/50'
                              : 'border-dashed border-stone-300 bg-stone-50/80 dark:border-stone-700 dark:bg-stone-950/30'
                            }`}
                          >
                            <div className="flex items-start justify-between gap-2">
                              <h4 className="text-sm font-bold text-[#7C2D12] dark:text-amber-300">
                                FY {year.label}
                              </h4>
                              <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${isAvailable
                                ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-300'
                                : 'bg-stone-200 text-stone-600 dark:bg-stone-800 dark:text-stone-300'
                              }`}>
                                {isAvailable
                                  ? (isTelugu ? 'డేటా ఉంది' : 'Available')
                                  : (isTelugu ? 'డేటా లేదు' : 'Not available')}
                              </span>
                            </div>

                            {isAvailable ? (
                              <>
                                <p className="mt-3 text-[11px] font-medium text-stone-500 dark:text-stone-400">
                                  {isTelugu ? 'మొత్తం ఖర్చు' : 'Total expenditure'}
                                </p>
                                <p className="mt-0.5 break-words text-lg font-extrabold tabular-nums text-stone-900 dark:text-white">
                                  {formatCurrency(total)}
                                </p>
                                <div className="mt-2 flex min-h-[82px] items-center justify-between gap-2">
                                  <p className="text-xs text-stone-500 dark:text-stone-400">
                                    {records.length.toLocaleString('en-IN')} {isTelugu ? 'వోచర్లు' : 'voucher lines'}
                                  </p>
                                  {slices.length > 0 && (
                                    <DonutChart
                                      slices={slices}
                                      onSelectSlice={(vendor) => openBreakdown(year, vendor)}
                                    />
                                  )}
                                </div>
                                <button
                                  type="button"
                                  disabled={records.length === 0}
                                  onClick={() => openBreakdown(year)}
                                  className="mt-3 min-h-[40px] w-full rounded-lg bg-amber-600 px-3 py-2 text-xs font-bold text-white transition hover:bg-amber-700 active:scale-[0.98] disabled:cursor-not-allowed disabled:bg-stone-300 disabled:text-stone-600 dark:disabled:bg-stone-800 dark:disabled:text-stone-500"
                                >
                                  {records.length > 0
                                    ? (isTelugu ? 'వివరాలు చూడండి' : 'View vouchers')
                                    : (isTelugu ? 'వోచర్లు లేవు' : 'No voucher records')}
                                </button>
                              </>
                            ) : (
                              <div className="flex flex-1 flex-col justify-center py-5 text-center">
                                <Info className="mx-auto h-5 w-5 text-stone-400" />
                                <p className="mt-2 text-xs font-semibold text-stone-600 dark:text-stone-300">
                                  {isTelugu ? 'డేటా అందుబాటులో లేదు' : 'Data not available'}
                                </p>
                                <p className="mt-1 text-[11px] leading-relaxed text-stone-500 dark:text-stone-400">
                                  {isTelugu ? 'ఈ ఆర్థిక సంవత్సరానికి రికార్డు ఫైల్ లేదు.' : 'No published record file was found for this financial year.'}
                                </p>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}

      <aside className="mt-8 rounded-xl border border-amber-200 bg-amber-50/70 p-4 text-xs leading-relaxed text-amber-950 dark:border-stone-800 dark:bg-stone-900/70 dark:text-stone-300">
        <strong>{isTelugu ? 'గమనిక:' : 'Important note:'}</strong>{' '}
        {isTelugu
          ? 'ప్రతి సర్పంచ్ చరిత్ర నమోదులో చూపిన సంవత్సరాన్ని ఆర్థిక సంవత్సరాల ప్రారంభ సూచికగా తీసుకుని ఐదు వరుస FYలను చూపిస్తున్నాము. ఇవి అధికారిక పదవీకాల ప్రారంభ/ముగింపు తేదీలుగా ధృవీకరించబడలేదు. డేటా ఫైల్ లేని FYలను ఖర్చు ₹0గా పరిగణించలేదు. అధికారిక ధృవీకరణ కోసం గ్రామ పంచాయతీ కార్యాలయాన్ని సంప్రదించండి.'
          : 'The year shown in each Sarpanch history entry is used as the anchor for displaying five consecutive financial years. These are not verified official tenure start/end dates. A missing FY file is shown as “Data not available”, not as ₹0 expenditure. Please verify official tenure dates and accounts with the Gram Panchayat office.'}
      </aside>

      {activeYearModal && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 p-0 backdrop-blur-xs sm:items-center sm:p-4"
          onClick={() => setActiveYearModal(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="fund-breakdown-title"
            className="flex max-h-[88dvh] w-full max-w-4xl flex-col rounded-t-3xl bg-white p-5 shadow-2xl sm:rounded-2xl dark:bg-stone-900"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-stone-200 pb-3 dark:border-stone-800">
              <div>
                <h3 id="fund-breakdown-title" className="text-lg font-bold text-[#7C2D12] dark:text-amber-300">
                  {isTelugu
                    ? `నిధుల వివరాలు (FY ${activeYearModal.label})`
                    : `Fund Breakdown (FY ${activeYearModal.label})`}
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
                aria-label={isTelugu ? 'మూసివేయండి' : 'Close modal'}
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
                  onChange={(event) => setSearchTerm(event.target.value)}
                  placeholder={isTelugu ? 'వెండర్ లేదా వోచర్ నంబర్ వెతకండి...' : 'Search vendor or voucher...'}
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
                    <th className="p-3">{isTelugu ? 'వోచర్ నం' : 'Voucher No'}</th>
                    <th className="p-3">{isTelugu ? 'తేదీ' : 'Date'}</th>
                    <th className="p-3">{isTelugu ? 'లబ్ధిదారు/ఏజెన్సీ' : 'Vendor'}</th>
                    <th className="p-3 text-right">{isTelugu ? 'మొత్తం (₹)' : 'Amount (₹)'}</th>
                    <th className="p-3">{isTelugu ? 'స్థితి' : 'Status'}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100 dark:divide-stone-800">
                  {modalVouchers.map((voucher) => (
                    <tr
                      key={`${voucher.v_id}-${voucher.id}`}
                      className="hover:bg-amber-50/40 dark:hover:bg-stone-800/50"
                    >
                      <td className="p-3 font-mono text-xs">{voucher.voucherno}</td>
                      <td className="p-3 whitespace-nowrap">{voucher.voucherdate}</td>
                      <td className="p-3 font-medium">{String(voucher.vendor ?? '').split('~')[0]}</td>
                      <td className="p-3 text-right font-bold tabular-nums">
                        {formatCurrency(amountValue(voucher.amount))}
                      </td>
                      <td className="p-3">
                        <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[11px] font-semibold text-emerald-800">
                          {voucher.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                  {modalVouchers.length === 0 && (
                    <tr>
                      <td colSpan={5} className="p-8 text-center text-sm text-stone-500 dark:text-stone-400">
                        {isTelugu ? 'ఈ ఫిల్టర్‌కు సరిపడే వోచర్లు లేవు.' : 'No vouchers match this filter.'}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
