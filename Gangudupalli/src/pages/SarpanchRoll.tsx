import React, { useEffect, useMemo, useState } from 'react';
import { Flower2, Landmark, Leaf, Search, Sprout } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { INITIAL_SARPANCH_RECORDS, type SarpanchRecord } from '../data/sarpanchRecords';
import { fetchPublicVisitorStats, fetchSarpanchRecords, recordVisitorOncePerDay } from '../services/gpData';

const YEARS = ['All Terms', '1995', '2001', '2006', '2013', '2021', '2026'];

const SarpanchRoll: React.FC = () => {
  const { language } = useApp();
  const [activeYear, setActiveYear] = useState('All Terms');
  const [query, setQuery] = useState('');
  const [remoteRecords, setRemoteRecords] = useState<SarpanchRecord[] | null>(null);
  const [visitCount, setVisitCount] = useState<number | null>(null);
  const telugu = language === 'te';

  useEffect(() => {
    let active = true;
    void fetchSarpanchRecords().then((items) => { if (active && items) setRemoteRecords(items); });
    void recordVisitorOncePerDay().then(() => fetchPublicVisitorStats()).then((count) => { if (active) setVisitCount(count); });
    return () => { active = false; };
  }, []);

  const records = useMemo(() => (remoteRecords ?? INITIAL_SARPANCH_RECORDS).filter((record) => {
    const matchesYear = activeYear === 'All Terms' || String(record.year) === activeYear;
    const matchesQuery = `${record.name} ${record.year}`.toLocaleLowerCase().includes(query.trim().toLocaleLowerCase());
    return matchesYear && matchesQuery;
  }), [remoteRecords, activeYear, query]);

  return (
    <div className="min-h-[calc(100dvh-80px)] bg-[#FAF7F2] text-[#2B2B2B]">
      <section className="relative isolate overflow-hidden border-b border-[#e8dfd2] bg-[linear-gradient(180deg,#fffaf1_0%,#FAF7F2_100%)] px-4 pb-12 pt-10 md:pb-16 md:pt-16">
        <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-28 opacity-40">
          <svg viewBox="0 0 1440 180" preserveAspectRatio="none" className="h-full w-full text-[#b6a27e]" fill="none" stroke="currentColor" strokeWidth="1.4">
            <path d="M0 130Q180 90 360 130T720 122T1080 130T1440 116M0 160h1440" />
            <path d="M95 132V52m0 0q-30-36-55-12m55 12q22-42 48-22m-48 23q-28-15-47 3m48-4q26-20 48-4M1290 125V40m0 0q-30-36-56-13m56 13q25-43 51-21m-51 23q-28-15-47 3m48-4q26-20 48-4" />
            <path d="M610 132V86h76v46m-86-46 48-32 48 32h-96m-17 0h130M1000 130V92h82v38m-92-38 51-34 51 34h-102" />
          </svg>
        </div>
        <div className="relative mx-auto max-w-5xl text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full border border-[#d7bd86] bg-[#fffaf0] text-[#B84A39] shadow-sm">
            <Landmark className="h-7 w-7" aria-hidden="true" />
          </div>
          <p className="font-heritage text-xs font-semibold tracking-[.22em] text-[#8d6a36]">
            {telugu ? 'గంగుడుపల్లి గ్రామ పంచాయతీ' : 'GANGUDUPALLI GRAM PANCHAYAT'}
          </p>
          <p lang="te" className="mt-1 font-sreekrishnadevaraya text-sm text-[#7d6b50]">గ్రామ పంచాయతీ · చంద్రగిరి మండలం · తిరుపతి జిల్లా</p>
          <h1 className="mx-auto mt-5 max-w-3xl font-serif text-3xl font-bold leading-tight tracking-tight text-[#8f3f32] md:text-5xl">
            {telugu ? 'మాజీ సర్పంచుల గౌరవ జాబితా' : 'Term-wise Sarpanch Roll of Honour'}
          </h1>
          <p className="mt-3 font-heritage text-sm text-[#705f49] md:text-base">
            {telugu ? 'మన గ్రామానికి సేవ చేసిన నాయకులను స్మరించుకుందాం' : 'Honouring the leaders who have served our village'}
          </p>
          <div className="mx-auto mt-6 flex max-w-xs items-center justify-center gap-3 text-[#C28B35]" aria-hidden="true">
            <span className="h-px flex-1 bg-[#d9c7a4]" />
            <Flower2 className="h-5 w-5" />
            <span className="h-px flex-1 bg-[#d9c7a4]" />
          </div>
        </div>
      </section>

      <section aria-label={telugu ? 'సర్పంచుల వివరాలు వెతకండి' : 'Search and filter Sarpanch records'} className="sticky top-[68px] z-30 border-b border-[#e5dac9] bg-[#FAF7F2]/95 shadow-sm backdrop-blur-md">
        <div className="mx-auto flex max-w-5xl flex-col gap-3 px-4 py-3 md:flex-row md:items-center md:justify-between md:px-8">
          <div className="flex gap-2 overflow-x-auto pb-1" aria-label={telugu ? 'పదవీకాలం ప్రకారం వడపోత' : 'Filter by year'}>
            {YEARS.map((year) => (
              <button key={year} type="button" aria-pressed={activeYear === year} onClick={() => setActiveYear(year)}
                className={`min-h-10 shrink-0 rounded-full border px-4 text-xs font-semibold transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B84A39] ${activeYear === year ? 'border-[#B84A39] bg-[#B84A39] text-white' : 'border-[#ded2bf] bg-[#fffdf8] text-[#655746] hover:border-[#B84A39]'}`}>
                {year === 'All Terms' ? (telugu ? 'అన్ని సంవత్సరాలు' : year) : year}
              </button>
            ))}
          </div>
          <label className="flex min-h-11 min-w-0 items-center gap-2 rounded-xl border border-[#ded2bf] bg-white px-3 text-[#76664f] focus-within:outline focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-[#B84A39] md:w-72">
            <Search className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span className="sr-only">{telugu ? 'పేరు లేదా సంవత్సరం ద్వారా వెతకండి' : 'Search by name or year'}</span>
            <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder={telugu ? 'పేరు లేదా సంవత్సరం...' : 'Search name or year...'} className="min-w-0 flex-1 bg-transparent text-sm text-[#2B2B2B] outline-none placeholder:text-[#827766]" />
          </label>
        </div>
      </section>

      <main className="mx-auto max-w-4xl px-4 py-9 md:px-8 md:py-12">
        <div className="mb-7 flex items-center justify-between gap-3">
          <div>
            <h2 className="font-serif text-xl font-bold text-[#3b342c] md:text-2xl">{telugu ? 'సర్పంచుల వివరాలు' : 'Our Sarpanches'}</h2>
            <p className="mt-1 font-heritage text-xs text-[#7b705f]">{telugu ? 'రికార్డుల ప్రకారం సంవత్సరాల వారీగా' : 'Listed chronologically by year'}</p>
          </div>
          <span className="rounded-full bg-[#f1e9dc] px-3 py-1.5 text-xs font-semibold text-[#735a35]">{records.length} {telugu ? 'రికార్డులు' : 'records'}</span>
        </div>

        <ol className="relative space-y-5 before:absolute before:bottom-7 before:left-[19px] before:top-7 before:w-px before:bg-[#D9B66E] md:space-y-6">
          {records.map((record, index) => (
            <li key={record.id} className="relative pl-12 md:pl-16">
              <span aria-hidden="true" className="absolute left-[11px] top-7 z-10 flex h-[17px] w-[17px] items-center justify-center rounded-full border-[3px] border-[#FAF7F2] bg-[#E6A817] ring-1 ring-[#c89628]" />
              <article className="rounded-2xl border border-[#e8dfd2] bg-[#fffdf9] p-5 shadow-[0_4px_18px_rgba(65,48,27,0.05)] transition hover:-translate-y-0.5 hover:shadow-md md:p-6">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                  <div className="flex h-[76px] w-[76px] shrink-0 items-center justify-center rounded-full border-[3px] border-double border-[#C28B35] bg-[#f7eee0] text-[#8e4737] shadow-inner">
                    <span className="font-serif text-2xl font-bold" aria-label={`Initials for ${record.name}`}>{record.name.split(' ').map((part) => part[0]).slice(0, 2).join('')}</span>
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="mb-2 flex flex-wrap items-center gap-2">
                      <span className="rounded-full bg-[#f7ead0] px-3 py-1 text-xs font-bold tracking-wide text-[#805a20]">{record.year}</span>
                      <span className="rounded-full bg-[#edf2e9] px-3 py-1 text-[11px] font-semibold text-[#3B7A57]">{telugu ? 'మాజీ సర్పంచ్' : 'Former Sarpanch'}</span>
                    </div>
                    <h3 className="font-serif text-xl font-bold leading-snug text-[#332e28] md:text-2xl">{record.name}</h3>
                    <p className="mt-2 text-xs text-[#6f6658]">
                      {telugu ? 'రిజర్వేషన్ వర్గం' : 'Reservation category'}: <span className="font-semibold text-[#765c37]">{record.reservationCategory || (telugu ? 'ధృవీకరించిన వివరాలు అందుబాటులో లేవు' : 'Not yet verified')}</span>
                    </p>
                  </div>
                  <div className="hidden text-[#3B7A57] sm:block" aria-hidden="true"><Sprout className="h-7 w-7" /></div>
                </div>
                <div className="mt-5 border-t border-dashed border-[#e3d8c6] pt-4">
                  <p className="mb-2 text-[11px] font-bold uppercase tracking-[.16em] text-[#9b7040]">{telugu ? 'సేవా విశేషాలు' : 'Milestones of service'}</p>
                  {record.milestones.length > 0 ? (
                    <ul className="space-y-2">{record.milestones.map((milestone) => <li key={milestone} className="flex items-start gap-2 text-sm leading-6 text-[#5e574d]"><Leaf className="mt-1 h-4 w-4 shrink-0 text-[#3B7A57]" />{milestone}</li>)}</ul>
                  ) : (
                    <p className="text-sm text-[#746b5e]">{telugu ? 'ధృవీకరించిన సేవా వివరాలు పంచాయతీ ద్వారా త్వరలో జోడించబడతాయి.' : 'Verified service milestones will be added after confirmation by the Gram Panchayat.'}</p>
                  )}
                </div>
              </article>
            </li>
          ))}
        </ol>
        {records.length === 0 && <div className="rounded-2xl border border-dashed border-[#d7c8b1] bg-[#fffdf9] p-10 text-center"><p className="font-serif text-lg font-semibold text-[#544736]">{telugu ? 'రికార్డులు కనుగొనబడలేదు' : 'No matching records found'}</p><button type="button" onClick={() => { setQuery(''); setActiveYear('All Terms'); }} className="mt-3 min-h-10 text-sm font-semibold text-[#B84A39] underline underline-offset-4">{telugu ? 'ఫిల్టర్లను తొలగించండి' : 'Clear filters'}</button></div>}
      </main>

      <section className="border-y border-[#e5d8c5] bg-[#f2ede3]">
        <div className="mx-auto flex max-w-5xl flex-col items-center gap-3 px-4 py-7 text-center md:flex-row md:justify-center md:gap-5">
          <Landmark className="h-6 w-6 text-[#B84A39]" aria-hidden="true" />
          <p className="text-sm leading-6 text-[#625747]">{telugu ? 'ఈ జాబితా పంచాయతీ రికార్డుల ఆధారంగా నవీకరించబడుతుంది. తప్పులు ఉంటే గ్రామ సచివాలయాన్ని సంప్రదించండి.' : 'This roll is maintained from Panchayat records. Please contact the Gram Sachivalayam to report a correction or submit supporting records.'}</p>
        </div>
      </section>
      <footer className="border-t-4 border-double border-[#C28B35] bg-[#2f352b] px-4 py-7 text-center text-sm text-[#f6eee0]">
        <p className="font-heritage font-semibold">{telugu ? 'గంగుడుపల్లి గ్రామ పంచాయతీ' : 'Gangudupalli Gram Panchayat'}</p>
        <p lang="te" className="mt-1 font-sreekrishnadevaraya text-xs text-[#d8c9ac]">చంద్రగిరి మండలం · తిరుపతి జిల్లా · ఆంధ్రప్రదేశ్</p>
        <p className="mt-3 text-xs text-[#d8c9ac]">{visitCount === null ? '' : (telugu ? 'సందర్శనలు: ' : 'Visits: ') + visitCount.toLocaleString('en-IN') + ' · '}© {new Date().getFullYear()} Gangudupalli Gram Panchayat</p>
      </footer>
    </div>
  );
};

export default SarpanchRoll;
