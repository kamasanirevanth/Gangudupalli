import React, { useState } from 'react';
import { Archive, CalendarDays, ChevronDown, Copy, Info, Phone, ShieldCheck, Users } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { REPRESENTATIVES } from '../data/representatives';
import { INITIAL_SARPANCH_RECORDS } from '../data/sarpanchRecords';

const CURRENT_TERM_START = '12 December 2026';
const CURRENT_TERM_START_TE = '12 డిసెంబర్ 2026';
const currentSarpanch = INITIAL_SARPANCH_RECORDS.find((record) => record.year === 2026);
const previousTermRepresentatives = REPRESENTATIVES;

export const Representatives: React.FC = () => {
  const { language, showToast } = useApp();
  const telugu = language === 'te';
  const [expandedTerm, setExpandedTerm] = useState('2026');

  const copyPhone = async (phone: string) => {
    try {
      await navigator.clipboard.writeText(phone);
      showToast(telugu ? 'ఫోన్ నంబర్ కాపీ చేయబడింది' : 'Phone number copied');
    } catch {
      showToast(telugu ? 'కాపీ చేయలేకపోయాము' : 'Could not copy phone number');
    }
  };

  const renderRepresentative = (rep: (typeof REPRESENTATIVES)[number]) => (
    <article
      key={rep.id}
      className={`flex min-w-0 flex-col items-center rounded-2xl border p-5 text-center shadow-sm transition hover:-translate-y-0.5 hover:shadow-md ${
        rep.featured
          ? 'border-amber-300 bg-white dark:border-amber-800 dark:bg-stone-900'
          : 'border-stone-200 bg-white dark:border-stone-800 dark:bg-stone-900'
      }`}
    >
      <img
        src={rep.photo}
        alt={telugu ? rep.nameTe : rep.nameEn}
        loading="lazy"
        className={`${rep.featured ? 'h-28 w-28' : 'h-24 w-24'} rounded-2xl border-2 border-amber-300 object-cover shadow-sm`}
      />
      <span className="mt-3 rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-950 dark:bg-amber-950/60 dark:text-amber-200">
        {telugu ? rep.roleTe : rep.roleEn}
      </span>
      <h4 className="mt-2 text-base font-bold text-stone-900 dark:text-white">
        {telugu ? rep.nameTe : rep.nameEn}
      </h4>
      <div className="mt-4 flex w-full gap-2">
        <a
          href={`tel:${rep.phone.replace(/\\s+/g, '')}`}
          className="inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-xl bg-[#7C2D12] px-3 text-xs font-bold text-white transition hover:bg-[#9A3412] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-600"
        >
          <Phone className="h-4 w-4" />
          <span>{rep.phone}</span>
        </a>
        <button
          type="button"
          aria-label={telugu ? 'ఫోన్ నంబర్ కాపీ చేయండి' : `Copy phone number for ${rep.nameEn}`}
          onClick={() => void copyPhone(rep.phone)}
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-stone-200 bg-stone-50 text-stone-700 hover:bg-stone-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-600 dark:border-stone-700 dark:bg-stone-800 dark:text-stone-200"
        >
          <Copy className="h-4 w-4" />
        </button>
      </div>
    </article>
  );

  const isCurrentExpanded = expandedTerm === '2026';
  const isPreviousExpanded = expandedTerm === '2021';

  return (
    <div className="min-h-[calc(100dvh-80px)] bg-[#FAF7F2] text-[#2B2B2B] dark:bg-stone-950 dark:text-stone-100">
      <section className="relative isolate overflow-hidden border-b border-[#e8dfd2] bg-[linear-gradient(180deg,#fffaf1_0%,#FAF7F2_100%)] px-4 pb-10 pt-10 dark:border-stone-800 dark:bg-[linear-gradient(180deg,#29231d_0%,#171411_100%)] md:pb-14 md:pt-14">
        <div className="relative mx-auto max-w-5xl text-center">
          <p className="font-heritage text-xs font-semibold tracking-[.22em] text-[#8d6a36] dark:text-amber-300">
            {telugu ? 'గంగుడుపల్లి గ్రామ పంచాయతీ' : 'GANGUDUPALLI GRAM PANCHAYAT'}
          </p>
          <p lang="te" className="mt-1 font-sreekrishnadevaraya text-sm text-[#7d6b50] dark:text-stone-400">
            గ్రామ పంచాయతీ · చంద్రగిరి మండలం · తిరుపతి జిల్లా
          </p>
          <h1 className="mx-auto mt-5 max-w-3xl font-serif text-3xl font-bold leading-tight tracking-tight text-[#8f3f32] dark:text-amber-300 md:text-5xl">
            {telugu ? 'పదవీకాలం వారీగా ప్రజా ప్రతినిధులు' : 'Term-wise Elected Representatives'}
          </h1>
          <p className="mx-auto mt-3 max-w-2xl text-sm leading-6 text-[#705f49] dark:text-stone-300 md:text-base">
            {telugu
              ? 'ప్రస్తుత గ్రామ పంచాయతీ పాలకవర్గం మరియు గత పదవీకాలాల ప్రతినిధుల వివరాలు.'
              : 'Current Gram Panchayat leadership and archived representative directories, organised by term.'}
          </p>
        </div>
      </section>

      <main className="mx-auto max-w-6xl space-y-5 px-4 py-8 md:px-8 md:py-12">
        <section className="overflow-hidden rounded-2xl border border-emerald-300 bg-white shadow-sm dark:border-emerald-900 dark:bg-stone-900">
          <button
            type="button"
            aria-expanded={isCurrentExpanded}
            aria-controls="representatives-term-2026"
            onClick={() => setExpandedTerm(isCurrentExpanded ? '' : '2026')}
            className="flex min-h-24 w-full flex-wrap items-center justify-between gap-4 p-5 text-left transition hover:bg-emerald-50/60 dark:hover:bg-emerald-950/20"
          >
            <div className="flex min-w-0 items-center gap-3">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                <ShieldCheck className="h-6 w-6" />
              </span>
              <span className="min-w-0">
                <span className="flex flex-wrap items-center gap-2 text-xs font-bold uppercase tracking-wide text-emerald-800 dark:text-emerald-300">
                  {telugu ? 'ప్రస్తుత పాలకవర్గం' : 'Current term'}
                  <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] text-emerald-800 dark:bg-emerald-950 dark:text-emerald-200">
                    {telugu ? 'ప్రస్తుతం' : 'ACTIVE'}
                  </span>
                </span>
                <span className="mt-1 block text-xl font-extrabold text-[#7C2D12] dark:text-amber-300">
                  2026–2031
                </span>
                <span className="mt-1 block text-xs text-stone-500 dark:text-stone-400">
                  {telugu ? `ప్రారంభ తేదీ: ${CURRENT_TERM_START_TE}` : `Started: ${CURRENT_TERM_START}`}
                </span>
              </span>
            </div>
            <div className="flex items-center gap-3 text-sm font-semibold text-stone-600 dark:text-stone-300">
              <span>{telugu ? 'ప్రస్తుత ప్రతినిధులు' : 'Current representatives'}</span>
              <ChevronDown className={`h-5 w-5 transition-transform ${isCurrentExpanded ? 'rotate-180' : ''}`} />
            </div>
          </button>

          {isCurrentExpanded && (
            <div id="representatives-term-2026" className="border-t border-emerald-100 p-5 dark:border-stone-800">
              <div className="mb-5 flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 text-sm leading-6 text-emerald-950 dark:border-emerald-900 dark:bg-emerald-950/30 dark:text-emerald-100">
                <CalendarDays className="mt-0.5 h-5 w-5 shrink-0" />
                <p>
                  <strong>{telugu ? 'కొత్త పదవీకాలం ప్రారంభం' : 'New term commenced'}:</strong>{' '}
                  {telugu
                    ? 'మీరు అందించిన సమాచారం ప్రకారం ఈ పాలకవర్గం 12 డిసెంబర్ 2026న బాధ్యతలు స్వీకరించింది.'
                    : 'According to the date you provided, this term commenced on 12 December 2026.'}
                </p>
              </div>

              {currentSarpanch ? (
                <div className="mx-auto max-w-md rounded-2xl border border-amber-300 bg-[#fffaf1] p-6 text-center shadow-sm dark:border-amber-900 dark:bg-stone-950">
                  <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-full border-4 border-double border-[#C28B35] bg-[#f7eee0] font-serif text-3xl font-bold text-[#8e4737] dark:bg-stone-800 dark:text-amber-300">
                    {currentSarpanch.name.split(' ').map((part) => part[0]).slice(0, 2).join('')}
                  </div>
                  <span className="mt-4 inline-flex rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-950 dark:bg-amber-950 dark:text-amber-200">
                    {telugu ? 'సర్పంచ్' : 'Sarpanch'}
                  </span>
                  <h2 className="mt-2 font-serif text-2xl font-bold text-[#7C2D12] dark:text-amber-300">
                    {currentSarpanch.name}
                  </h2>
                  <p className="mt-2 text-xs text-stone-500 dark:text-stone-400">
                    {telugu ? 'పేరు సర్పంచ్ చరిత్ర రికార్డు నుంచి తీసుకోబడింది.' : 'Name taken from the Sarpanch history record.'}
                  </p>
                </div>
              ) : (
                <p className="rounded-xl border border-dashed border-stone-300 p-6 text-center text-sm text-stone-500">
                  {telugu ? 'ప్రస్తుత సర్పంచ్ వివరాలు ధృవీకరణ కోసం వేచి ఉన్నాయి.' : 'Current Sarpanch details are awaiting verification.'}
                </p>
              )}

              <div className="mt-5 flex items-start gap-3 rounded-xl border border-dashed border-stone-300 p-4 text-sm leading-6 text-stone-600 dark:border-stone-700 dark:text-stone-300">
                <Info className="mt-0.5 h-5 w-5 shrink-0 text-amber-700 dark:text-amber-300" />
                <p>
                  {telugu
                    ? 'కొత్త ఉప సర్పంచ్ మరియు వార్డు సభ్యుల పేర్లు, ఫోన్ నంబర్లు, ఫోటోలు ఇంకా ఈ వెబ్‌సైట్ రికార్డుల్లో లేవు. ధృవీకరించని పాత వివరాలను ప్రస్తుత పాలకవర్గానికి ఆపాదించకుండా ఇక్కడ వేరుగా ఉంచాం.'
                    : 'The new Upa-Sarpanch and ward-member names, phone numbers and photos are not yet present in the website records. Older contacts are not being presented as members of this new term without verification.'}
                </p>
              </div>
            </div>
          )}
        </section>

        <section className="overflow-hidden rounded-2xl border border-[#e8dfd2] bg-white shadow-sm dark:border-stone-800 dark:bg-stone-900">
          <button
            type="button"
            aria-expanded={isPreviousExpanded}
            aria-controls="representatives-term-2021"
            onClick={() => setExpandedTerm(isPreviousExpanded ? '' : '2021')}
            className="flex min-h-24 w-full flex-wrap items-center justify-between gap-4 p-5 text-left transition hover:bg-amber-50/60 dark:hover:bg-stone-800/60"
          >
            <div className="flex min-w-0 items-center gap-3">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-stone-100 text-stone-600 dark:bg-stone-800 dark:text-stone-300">
                <Archive className="h-6 w-6" />
              </span>
              <span>
                <span className="block text-xs font-bold uppercase tracking-wide text-stone-500 dark:text-stone-400">
                  {telugu ? 'గత పాలకవర్గం · ఆర్కైవ్' : 'Previous term · Archive'}
                </span>
                <span className="mt-1 block text-xl font-extrabold text-[#7C2D12] dark:text-amber-300">
                  2021–2026
                </span>
                <span className="mt-1 block text-xs text-stone-500 dark:text-stone-400">
                  {telugu ? 'గతంలో ప్రచురించిన ప్రతినిధుల జాబితా' : 'Previously published representative directory'}
                </span>
              </span>
            </div>
            <div className="flex items-center gap-3 text-sm font-semibold text-stone-600 dark:text-stone-300">
              <span>{previousTermRepresentatives.length} {telugu ? 'రికార్డులు' : 'records'}</span>
              <ChevronDown className={`h-5 w-5 transition-transform ${isPreviousExpanded ? 'rotate-180' : ''}`} />
            </div>
          </button>

          {isPreviousExpanded && (
            <div id="representatives-term-2021" className="border-t border-stone-100 p-5 dark:border-stone-800">
              <div className="mb-5 flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50/70 p-4 text-sm leading-6 text-amber-950 dark:border-amber-900 dark:bg-amber-950/20 dark:text-amber-100">
                <Archive className="mt-0.5 h-5 w-5 shrink-0" />
                <p>
                  {telugu
                    ? 'ఈ వివరాలు పాత వెబ్‌సైట్ ప్రతినిధుల డైరెక్టరీ నుంచి భద్రపరచబడ్డాయి. ఇవి 2026లో ప్రారంభమైన కొత్త పాలకవర్గానికి చెందినవని అర్థం కాదు.'
                    : 'These contacts are retained from the earlier website directory. Their inclusion here does not imply that they belong to the new term that began in December 2026.'}
                </p>
              </div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {previousTermRepresentatives.map(renderRepresentative)}
              </div>
            </div>
          )}
        </section>

        <section className="flex items-start gap-3 rounded-xl border border-[#e5d8c5] bg-[#f2ede3] p-4 text-sm leading-6 text-[#625747] dark:border-stone-800 dark:bg-stone-900 dark:text-stone-300">
          <Users className="mt-0.5 h-5 w-5 shrink-0 text-[#B84A39]" />
          <p>
            {telugu
              ? 'ప్రస్తుత పాలకవర్గం పూర్తి వివరాలు అందిన తర్వాత ఈ పేజీని నవీకరించవచ్చు. అధికారిక ధృవీకరణ కోసం గ్రామ పంచాయతీ కార్యాలయాన్ని సంప్రదించండి.'
              : 'The current-term directory can be completed when the newly elected representatives’ verified details are available. Please contact the Gram Panchayat office for official confirmation.'}
          </p>
        </section>
      </main>
    </div>
  );
};
