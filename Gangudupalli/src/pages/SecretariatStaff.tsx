import React, { useEffect, useMemo, useState } from 'react';
import { Briefcase, Calendar, Copy, Phone, Search, X } from 'lucide-react';
import { TeluguPingLoader } from '../components/TeluguPingLoader';
import { useApp } from '../context/AppContext';
import { JOB_CHARTS, OFFICER_API_URL, PUBLIC_HOLIDAYS } from '../data/holidaysAndJobCharts';
import { SecretariatOfficer } from '../types/panchayat';

const CACHE_KEY = 'gp_officers_v2';
const CACHE_TTL_MS = 15 * 60 * 1000;

export const SecretariatStaff: React.FC = () => {
  const { language, showToast } = useApp();
  const [officers, setOfficers] = useState<SecretariatOfficer[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [query, setQuery] = useState('');
  const [selectedJobChart, setSelectedJobChart] = useState<{
    name: string;
    desig: string;
    isSecretary: boolean;
  } | null>(null);
  const [showCalendar, setShowCalendar] = useState(false);

  useEffect(() => {
    const fetchOfficers = async () => {
      setLoading(true);
      setError(false);
      try {
        const cachedRaw = sessionStorage.getItem(CACHE_KEY);
        if (cachedRaw) {
          const { ts, data } = JSON.parse(cachedRaw);
          if (Date.now() - ts < CACHE_TTL_MS) {
            setOfficers(data);
            setLoading(false);
            return;
          }
        }
        const res = await fetch(OFFICER_API_URL);
        if (!res.ok) throw new Error('API failed');
        const data: SecretariatOfficer[] = await res.json();
        setOfficers(data);
        sessionStorage.setItem(CACHE_KEY, JSON.stringify({ ts: Date.now(), data }));
      } catch {
        setError(true);
      } finally {
        setLoading(false);
      }
    };
    fetchOfficers();
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return officers;
    return officers.filter((o) =>
      [o.emp_name, o.emp_name_en, o.desig, o.desig_en, o.phone_no]
        .filter(Boolean)
        .some((val) => val!.toLowerCase().includes(q))
    );
  }, [officers, query]);

  return (
    <section className="mx-auto max-w-6xl px-4 py-6">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-heritage text-2xl font-bold text-[#7C2D12] dark:text-amber-300">
            {language === 'te' ? 'గ్రామ సచివాలయ అధికారుల వివరాలు' : 'Village Secretariat Officers'}
          </h2>
          <p className="text-xs text-stone-600 dark:text-stone-400">
            {language === 'te'
              ? `మొత్తం అధికారులు: ${filtered.length}`
              : `Officers Found: ${filtered.length}`}
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowCalendar(true)}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-amber-300 bg-amber-50 px-4 text-sm font-bold text-amber-950 transition hover:bg-amber-100 active:scale-95 dark:border-amber-800 dark:bg-amber-950/50 dark:text-amber-200"
        >
          <Calendar className="h-4 w-4" />
          {language === 'te' ? 'సెలవుల క్యాలెండర్' : 'Holiday Calendar'}
        </button>
      </div>

      {/* Search Bar */}
      <div className="relative mb-6">
        <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-stone-400" />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={
            language === 'te'
              ? 'పేరు, హోదా లేదా ఫోన్ నంబర్ ద్వారా వెతకండి...'
              : 'Search by name, designation, or phone...'
          }
          className="min-h-[46px] w-full rounded-2xl border border-amber-200 bg-white pr-4 pl-10 text-sm shadow-xs outline-none focus:border-amber-600 dark:border-stone-700 dark:bg-stone-900"
        />
      </div>

      <TeluguPingLoader
        isLoading={loading}
        language={language}
        labelTe="గ్రామ సచివాలయ సిబ్బంది వివరాలు లోడ్ అవుతున్నాయి..."
        labelEn="Fetching Village Secretariat staff..."
      />

      {error && !loading && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">
          {language === 'te'
            ? 'అధికారుల వివరాలు లోడ్ చేయడంలో లోపం జరిగింది. దయచేసి కొంతసేపటి తర్వాత ప్రయత్నించండి.'
            : 'Unable to load officer directory. Please check your network and retry.'}
        </div>
      )}

      {!loading && !error && (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((officer, idx) => {
            const name = language === 'en' && officer.emp_name_en ? officer.emp_name_en : officer.emp_name;
            const desig = language === 'en' && officer.desig_en ? officer.desig_en : officer.desig;
            const onLeave = officer.Status?.toLowerCase() === 'leave';
            const isSecretary = (officer.desig_en || officer.desig || '')
              .toLowerCase()
              .includes('panchayat secretary');

            return (
              <article
                key={`${officer.emp_img}-${idx}`}
                className="heritage-card flex flex-col items-center rounded-2xl border border-amber-200/80 bg-white p-5 text-center shadow-sm dark:border-stone-800 dark:bg-stone-900"
              >
                <img
                  src={`https://gangudupalli-in-website.web.app/photos/${officer.emp_img}.jpeg`}
                  alt={name}
                  loading="lazy"
                  onError={(e) => {
                    (e.currentTarget as HTMLImageElement).src =
                      'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96"><rect width="96" height="96" fill="%23FEF3C7"/><text x="50%" y="54%" dominant-baseline="middle" text-anchor="middle" fill="%2392400E" font-size="28">GP</text></svg>';
                  }}
                  className="h-24 w-24 rounded-full border-4 border-amber-200 object-cover shadow-sm"
                />

                <h3 className="mt-3 text-base font-bold text-stone-900 dark:text-stone-100">{name}</h3>

                {/* Brass Nameplate Accent preserved from original design */}
                <p className="mt-1.5 rounded-md border border-amber-400/60 bg-gradient-to-r from-amber-100 via-yellow-50 to-amber-100 px-3 py-1 text-xs font-bold text-amber-950 shadow-inner dark:from-amber-950/60 dark:to-amber-900/40 dark:text-amber-200">
                  {desig}
                </p>

                {onLeave && (
                  <span className="mt-2 rounded-full bg-rose-100 px-2.5 py-0.5 text-xs font-bold text-rose-700">
                    {language === 'te' ? 'సెలవులో ఉన్నారు' : 'On Leave'}
                    {officer.comments ? ` (${officer.comments})` : ''}
                  </span>
                )}

                <div className="mt-4 flex w-full gap-2">
                  <a
                    href={`tel:${officer.phone_no}`}
                    className="inline-flex min-h-[42px] flex-1 items-center justify-center gap-1.5 rounded-xl bg-emerald-700 px-3 text-xs font-bold text-white transition hover:bg-emerald-800 active:scale-95"
                  >
                    <Phone className="h-3.5 w-3.5" />
                    {officer.phone_no}
                  </a>
                  <button
                    type="button"
                    aria-label="Copy phone number"
                    onClick={() => {
                      navigator.clipboard?.writeText(officer.phone_no);
                      showToast(language === 'te' ? 'నంబర్ కాపీ చేయబడింది' : 'Phone copied');
                    }}
                    className="flex h-[42px] w-[42px] items-center justify-center rounded-xl border border-stone-200 bg-stone-50 text-stone-700 hover:bg-stone-100 active:scale-95 dark:border-stone-700 dark:bg-stone-800 dark:text-stone-200"
                  >
                    <Copy className="h-4 w-4" />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => setSelectedJobChart({ name, desig, isSecretary })}
                  className="mt-2.5 inline-flex min-h-[40px] w-full items-center justify-center gap-1.5 rounded-xl border border-amber-300 bg-amber-50/70 px-3 text-xs font-semibold text-amber-950 transition hover:bg-amber-100 active:scale-95 dark:border-amber-900 dark:bg-stone-800 dark:text-amber-200"
                >
                  <Briefcase className="h-3.5 w-3.5" />
                  {language === 'te' ? 'పని వివరాలు (Job Chart)' : 'View Job Chart'}
                </button>
              </article>
            );
          })}
        </div>
      )}

      {/* Job Chart Modal */}
      {selectedJobChart && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
          onClick={() => setSelectedJobChart(null)}
        >
          <div
            className="max-h-[85dvh] w-full max-w-lg overflow-auto rounded-2xl bg-white p-5 shadow-2xl dark:bg-stone-900"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-2 border-b border-stone-200 pb-3 dark:border-stone-800">
              <div>
                <h3 className="text-base font-bold text-[#7C2D12] dark:text-amber-300">
                  {selectedJobChart.name}
                </h3>
                <p className="text-xs text-stone-500">{selectedJobChart.desig}</p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedJobChart(null)}
                className="rounded-full p-1.5 hover:bg-stone-100 dark:hover:bg-stone-800"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <ul className="mt-4 list-disc space-y-2 pl-5 text-sm leading-relaxed text-stone-700 dark:text-stone-200">
              {(selectedJobChart.isSecretary ? JOB_CHARTS.secretary : JOB_CHARTS.general)[
                language
              ].map((duty, i) => (
                <li key={i}>{duty}</li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {/* AP Public Holiday Calendar Modal */}
      {showCalendar && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
          onClick={() => setShowCalendar(false)}
        >
          <div
            className="max-h-[85dvh] w-full max-w-lg overflow-auto rounded-2xl bg-white p-5 shadow-2xl dark:bg-stone-900"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-stone-200 pb-3 dark:border-stone-800">
              <h3 className="text-base font-bold text-[#7C2D12] dark:text-amber-300">
                {language === 'te' ? 'ఆంధ్రప్రదేశ్ ప్రభుత్వ సెలవులు' : 'AP Public Holidays'}
              </h3>
              <button type="button" onClick={() => setShowCalendar(false)}>
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="mt-3 divide-y divide-stone-100 dark:divide-stone-800">
              {PUBLIC_HOLIDAYS.map((h) => (
                <div key={h.date} className="flex items-center justify-between py-2.5 text-sm">
                  <span className="font-semibold text-stone-800 dark:text-stone-100">
                    {language === 'te' ? h.nameTe : h.nameEn}
                  </span>
                  <span className="rounded-md bg-amber-100 px-2 py-0.5 text-xs font-bold text-amber-900 tabular-nums">
                    {h.date}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </section>
  );
};