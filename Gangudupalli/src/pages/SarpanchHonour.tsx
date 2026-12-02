import { useState } from 'react';

type IconName = 'search' | 'arrow' | 'pin' | 'phone' | 'leaf' | 'water' | 'sun' | 'people' | 'road' | 'health';
function Icon({ name, className = '' }: { name: IconName; className?: string }) {
  const paths: Record<IconName, React.ReactNode> = {
    search: <><circle cx="10.5" cy="10.5" r="6.5" /><path d="m16 16 4 4" /></>,
    arrow: <path d="M5 12h14m-5-5 5 5-5 5" />,
    pin: <><path d="M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 1 1 14 0Z" /><circle cx="12" cy="10" r="2" /></>,
    phone: <path d="m7 3 3 5-3 3c2 3 3 4 6 6l3-3 5 3c0 3-2 5-5 4C9 19 5 15 3 8 2 5 4 3 7 3Z" />,
    leaf: <><path d="M5 20C1 8 12 4 21 3c0 11-4 18-13 15M4 21 16 9" /></>,
    water: <><path d="M12 2S5 10 5 15a7 7 0 0 0 14 0c0-5-7-13-7-13Z" /><path d="M9 15a3 3 0 0 0 3 3" /></>,
    sun: <><circle cx="12" cy="12" r="4" /><path d="M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2" /></>,
    people: <><circle cx="9" cy="7" r="3" /><path d="M3 21v-4a6 6 0 0 1 12 0v4m2-17a3 3 0 0 1 0 6m2 4a5 5 0 0 1 2 4v3" /></>,
    road: <><path d="m7 3-4 18M17 3l4 18M12 3v3m0 4v4m0 4v3" /></>,
    health: <><path d="M4 5h16v16H4zM9 5V2h6v3m-3 5v7m-4-3h8" /></>,
  };
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={`h-5 w-5 shrink-0 ${className}`}>{paths[name]}</svg>;
}

function Emblem({ small = false }: { small?: boolean }) {
  return <div className={`flex shrink-0 items-center justify-center rounded-full border border-[#b99450] bg-[#f5edda] text-[#8b4935] ${small ? 'h-12 w-12' : 'h-15 w-15'}`}>
    <svg viewBox="0 0 60 60" className="h-12 w-12" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
      <path d="M14 43C3 32 12 15 16 13M46 43c11-11 2-28-2-30M12 24l6 3m-7 3 6 2m-4 5 6 1m29-14-6 3m7 3-6 2m4 5-6 1M20 46h20M23 42V29h14v13M20 29h20l-4-5H24l-4 5Zm7-5v-5h6v5m-3-5v-5m-12 30c6 5 18 5 24 0" />
      <path d="M28 42v-8h4v8M25 10l5-3 5 3" />
    </svg>
  </div>;
}

function Landscape() {
  return <svg viewBox="0 0 1440 270" preserveAspectRatio="xMidYMax slice" className="pointer-events-none absolute bottom-0 h-52 w-full text-[#a89871]" fill="none" stroke="currentColor" strokeWidth="1.3" aria-hidden="true">
    <g opacity=".30">
      <path d="M0 227Q160 197 306 231T610 234T970 225T1440 220M0 248Q200 224 360 250m460-3q350-49 620-7M0 265h1440" />
      <path d="M39 224V104m0 16Q5 69 0 104m39 15Q51 62 82 88m-43 30Q10 79 6 81m33 37q35-40 58-10m-58 13q-14-15-38-5m38 3q33-9 48 9M110 231V146m0 9q-22-36-48-20m48 18q13-43 40-30m-40 31q36-22 51-2m-51 4q-25-17-42 1" />
      <path d="M1256 228V106m0 9q-20-49-53-35m53 35q20-52 51-29m-51 30q-37-23-57-4m57 4q36-26 60-4m-60 6q-14-4-26 10M1362 223V149m0 5q-26-38-49-16m49 17q19-43 43-27m-43 28q35-19 57 3m-57-3q-26-6-43 8" />
      <path d="M168 229v-46h85v47m-96-47 53-34 53 34H157Zm23 46v-30h17v30m23-24h19v14h-19M1080 226v-42h92v42m-103-42 57-38 57 38h-114Zm43 42v-27h22v27M939 229v-54h67v54m-75-54h83l-10-12h-63l-10 12Zm13-13 7-13h43l7 13m-44-14 6-13h24l7 13m-26-14v-12h14v12m-7-12v-12m-12 108v-29h25v29" />
      <path d="m300 236 24-21 20 19 28-31 35 31m781-5 21-24 25 24M325 254q80-29 156-10m525 1q-52-15-100-3" />
    </g>
  </svg>;
}

function Ornament({ className = '' }: { className?: string }) {
  return <div className={`flex items-center justify-center gap-3 text-[#aa7932] ${className}`} aria-hidden="true">
    <span className="h-px w-14 bg-[#c8aa72]/60" />
    <svg viewBox="0 0 60 24" className="h-6 w-15" fill="none" stroke="currentColor" strokeWidth="1"><path d="m30 3 9 9-9 9-9-9 9-9Zm-15 3 6 6-6 6-6-6 6-6Zm30 0 6 6-6 6-6-6 6-6ZM0 12h9m42 0h9" /><circle cx="30" cy="12" r="3" /></svg>
    <span className="h-px w-14 bg-[#c8aa72]/60" />
  </div>;
}

const leaders = [
  { id: '2021–Present', name: 'Sri Yalamanchili Venkata Subbaiah', telugu: 'శ్రీ యలమంచిలి వెంకట సుబ్బయ్య', category: 'BC-A', active: true, year: '2021', color: '#e9e4d7',
    milestones: [{ icon: 'people', text: 'Digital Gram Sachivalayam' }, { icon: 'water', text: '100% Jal Jeevan tap water coverage' }, { icon: 'sun', text: 'Solar street lights for a brighter village' }] },
  { id: '2001–2006', name: 'Smt. Bollina Lakshmi Narasamma', telugu: 'శ్రీమతి బొల్లిన లక్ష్మీ నరసమ్మ', category: 'Woman (General)', active: false, year: '2001', color: '#eee0d4',
    milestones: [{ icon: 'people', text: "Strengthened women’s DWCRA self-help groups" }, { icon: 'sun', text: 'Village-wide street electrification' }, { icon: 'health', text: 'Primary health center upgrade' }] },
  { id: '1995–2000', name: 'Sri Kandukuri Narayana Rao', telugu: 'శ్రీ కందుకూరి నారాయణ రావు', category: 'General', active: false, year: '1995', color: '#e5e7da',
    milestones: [{ icon: 'road', text: 'Main village cement concrete roads' }, { icon: 'water', text: 'Drinking water borewells for village schools' }, { icon: 'leaf', text: 'Village tank (Cheruvu) rejuvenation' }] },
];

function Portrait({ index, color }: { index: number; color: string }) {
  return <div className="relative mx-auto h-27 w-27 shrink-0 rounded-full border border-[#b98e4c] p-1.5 md:h-30 md:w-30">
    <div className="absolute inset-[3px] rounded-full border border-dashed border-[#b98e4c]" />
    <svg viewBox="0 0 100 100" role="img" aria-label={`Illustrated portrait of ${leaders[index].name}`} className="h-full w-full overflow-hidden rounded-full" style={{ background: color }}>
      <path d="M8 105c0-28 17-40 42-40s42 12 42 40" fill={index === 1 ? '#92704d' : '#fbfaf4'} />
      {index === 1 && <path d="m25 72 47 33H43L17 83Z" fill="#b07840" />}
      <path d="M42 58h17v17c-6 6-12 5-17 0Z" fill="#b98865" />
      <ellipse cx="50" cy="42" rx="22" ry="28" fill="#c99975" />
      <path d={index === 1 ? 'M28 48c-9-23 0-36 23-36 22 0 26 20 20 37l-6-22c-15 5-20-5-20-5L32 37Z' : index === 2 ? 'M28 36c-2-19 9-25 22-25 16 0 25 11 22 27l-7-14-14-4-15 7-8 17Z' : 'M28 38c-5-24 12-29 25-28 18 0 23 14 19 29l-6-15c-10 3-21 2-27 0Z'} fill={index === 2 ? '#dedbd0' : '#3c3931'} />
      <path d="M35 41h8m14 0h8" stroke="#554333" strokeWidth="2" strokeLinecap="round" />
      <circle cx="40" cy="44" r="1.5" fill="#302e29" /><circle cx="60" cy="44" r="1.5" fill="#302e29" />
      <path d="m50 44-3 9h5m-10 7q8 5 16-1" fill="none" stroke="#8e5b43" strokeWidth="1.4" />
      {index !== 1 && <path d="M40 56q10-7 20 0l-1 3q-9-3-18 0Z" fill={index === 2 ? '#e1ddd1' : '#4b4035'} />}
      {index === 1 && <><circle cx="50" cy="35" r="2" fill="#a63e30" /><circle cx="28" cy="53" r="2" fill="#d5a740" /><circle cx="72" cy="53" r="2" fill="#d5a740" /><path d="M35 74q15 20 30 0" fill="none" stroke="#c8a04d" strokeWidth="2" /></>}
      {index !== 1 && <path d="m36 72 14 9 14-9m-14 9v23" fill="none" stroke="#d3cec2" />}
    </svg>
  </div>;
}

function LeaderCard({ leader, index }: { leader: typeof leaders[number]; index: number }) {
  return <article className="relative rounded-xl border border-[#e6dfd1] bg-[#fffefa] p-6 shadow-[0_3px_12px_#53432b04] md:px-8 md:py-7">
    <div className="absolute top-9 -left-[35px] h-3 w-3 rounded-full border-[3px] border-[#faf7f2] bg-[#c99b3e] ring-1 ring-[#c99b3e] md:-left-[43px]" />
    <div className="flex flex-col gap-5 md:flex-row md:gap-8">
      <div className="pt-1"><Portrait index={index} color={leader.color} /><p className="mt-3 text-center text-xs font-medium tracking-[.16em] text-[#77664e]">SARPANCH</p></div>
      <div className="min-w-0 flex-1">
        <div className="mb-3 flex flex-wrap items-center gap-3">
          <span className={`rounded-md px-3 py-1 text-xs font-semibold ${leader.active ? 'bg-[#edf3e9] text-[#386545]' : 'bg-[#f4efe5] text-[#775b36]'}`}>{leader.id}</span>
          {leader.active && <span className="flex items-center gap-1.5 text-xs font-medium text-[#3b704e]"><span className="h-1.5 w-1.5 rounded-full bg-[#4c835a]" /> Currently serving</span>}
        </div>
        <h3 className="font-serif text-[23px] leading-snug tracking-[-.3px] text-[#342c25] md:text-[25px]">{leader.name}</h3>
        <p lang="te" className="mt-1.5 font-[Noto_Serif_Telugu] text-sm text-[#786f60]">{leader.telugu}</p>
        <p className="mt-3 text-xs text-[#71685b]">Reservation category <span className="mx-2 text-[#b7a68b]">|</span><span className="font-medium text-[#514a3f]">{leader.category}</span></p>
        <div className="my-4 h-px bg-[#eee8dd]" />
        <p className="mb-2.5 text-xs font-semibold tracking-[.13em] text-[#8e6243]">MILESTONES OF SERVICE</p>
        <ul className="space-y-2">{leader.milestones.map(m => <li key={m.text} className="flex items-center gap-2.5 text-sm text-[#5c5b4f]"><Icon name={m.icon as IconName} className="!h-4 !w-4 text-[#718060]" />{m.text}</li>)}</ul>
      </div>
    </div>
  </article>;
}

export default function App() {
  const [term, setTerm] = useState('All Terms');
  const [search, setSearch] = useState('');
  const [telugu, setTelugu] = useState(false);
  const [info, setInfo] = useState<string | null>(null);
  const filtered = leaders.filter(l => (term === 'All Terms' || l.id === term) && `${l.name} ${l.telugu} ${l.category} ${l.id}`.toLowerCase().includes(search.toLowerCase()));
  const control = 'min-h-11 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b84a39] focus-visible:ring-offset-2';
  return <div className="min-h-screen overflow-x-hidden bg-[#faf7f2] font-sans text-[#2b2b2b]">
    <div className="h-1.5 bg-[#b84a39]" />
    <header className="border-b border-[#e6dfd1] bg-[#fffcf6]">
      <div className="mx-auto flex max-w-[1184px] items-center justify-between gap-3 px-5 py-5 md:px-8">
        <a href="#" className={`flex min-w-0 items-center gap-3 ${control}`} aria-label="Peddapadu Gram Panchayat home"><Emblem /><div className="min-w-0"><p className="font-serif text-lg font-semibold text-[#493d2c] md:text-[22px]">Peddapadu Gram Panchayat</p><p className="mt-1 text-xs tracking-[.03em] text-[#756a58]"><span lang="te" className="font-[Noto_Serif_Telugu]">పెదపాడు గ్రామ పంచాయతీ</span><span className="hidden md:inline"> <span className="mx-2">·</span> Andhra Pradesh</span></p></div></a>
        <div className="flex shrink-0 rounded-lg border border-[#ded5c6] p-1" aria-label="Language selection">{['EN', 'తెలుగు'].map((lang, i) => <button key={lang} onClick={() => setTelugu(i === 1)} aria-pressed={telugu === (i === 1)} className={`${control} px-2.5 text-xs font-medium md:px-3 ${telugu === (i === 1) ? 'bg-[#b84a39] text-white' : 'text-[#6e6250]'}`}>{lang}</button>)}</div>
      </div>
    </header>

    <section className="relative isolate px-5 pb-15 pt-12 text-center md:pb-17 md:pt-13">
      <Landscape />
      <div className="relative mx-auto max-w-3xl">
        <p className="mb-4 text-xs font-semibold tracking-[.22em] text-[#92703d]">{telugu ? 'మన గ్రామం · మన నాయకత్వం · మన వారసత్వం' : 'OUR VILLAGE. OUR LEADERS. OUR LEGACY.'}</p>
        <h1 className="font-serif text-[37px] leading-[1.15] tracking-[-1px] text-[#a13f30] md:text-[49px]">{telugu ? 'సర్పంచుల గౌరవ జాబితా' : 'Term-wise Sarpanch'}<br className={telugu ? 'hidden' : ''} />{!telugu && ' Roll of Honour'}</h1>
        <p lang="te" className="mt-4 font-[Noto_Serif_Telugu] text-base text-[#866d4b]">మన గ్రామ సారథులు — సేవా ప్రయాణం</p>
        <Ornament className="my-4" />
        <p className="mx-auto max-w-[530px] text-sm leading-7 text-[#6f685b]">{telugu ? 'మన గ్రామ అభివృద్ధికి అంకితమైన నాయకత్వాన్ని, సేవలను స్మరించుకుందాం.' : 'Honouring the leadership, dedication, and service that have shaped our village — one term at a time.'}</p>
      </div>
    </section>

    <div className="sticky top-0 z-20 border-y border-[#e5ddcf] bg-[#faf7f2]/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-[1000px] flex-col gap-3 px-5 py-4 md:flex-row md:items-center md:justify-between md:px-8">
        <div className="flex gap-1 overflow-x-auto" role="tablist" aria-label="Filter by term">{['All Terms', '1995–2000', '2001–2006', '2021–Present'].map(t => <button key={t} role="tab" aria-selected={term === t} onClick={() => setTerm(t)} className={`${control} shrink-0 rounded-full px-4 text-xs font-medium transition-colors ${term === t ? 'bg-[#b84a39] text-white' : 'text-[#6d6457] hover:bg-[#eee7db]'}`}>{t}</button>)}</div>
        <label className="flex min-h-11 items-center gap-2.5 rounded-lg border border-[#e0d8ca] bg-[#fffdf8] px-3 text-[#84765f]"><Icon name="search" className="!h-4 !w-4" /><input aria-label="Search by name, term or category" value={search} onChange={e => setSearch(e.target.value)} placeholder="Search by name or term..." className="min-h-11 w-full min-w-0 bg-transparent text-sm text-[#514a3f] outline-none placeholder:text-[#827968] focus-visible:ring-2 focus-visible:ring-[#b84a39] md:w-47" /></label>
      </div>
    </div>

    <main className="mx-auto max-w-[1000px] px-5 pb-12 pt-9 md:px-8 md:pb-14">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-2"><p className="text-sm text-[#756b5a]"><span className="font-semibold text-[#493f31]">{filtered.length} {filtered.length === 1 ? 'term' : 'terms'}</span> of service & commitment</p><span className="text-xs text-[#786e5d]">Present to past</span></div>
      <div className="relative ml-1 border-l border-[#d7bc7e] pl-7 md:ml-3 md:pl-9">
        <div className="space-y-6">{filtered.map(leader => <LeaderCard key={leader.id} leader={leader} index={leaders.indexOf(leader)} />)}</div>
        {filtered.length === 0 && <div className="rounded-xl border border-[#e6dfd1] bg-[#fffefa] p-10 text-center"><h2 className="font-serif text-2xl">No matching terms</h2><p className="mt-3 text-sm text-[#756b5a]">Try another name, reservation category, or term.</p><button className={`${control} mt-4 px-4 text-sm text-[#a13f30] underline`} onClick={() => { setSearch(''); setTerm('All Terms'); }}>Clear filters</button></div>}
      </div>
      <div className="mt-7 flex items-center justify-center gap-2 text-xs text-[#7b705f]"><Icon name="leaf" className="!h-4 !w-4 text-[#8c7e57]" /> Rooted in service. Growing together.</div>
    </main>

    <section aria-label="Village achievements" className="border-y border-[#e2dfce] bg-[#f0f0e5]">
      <div className="mx-auto grid max-w-[1000px] grid-cols-1 gap-6 px-5 py-8 md:grid-cols-3 md:gap-0 md:px-8">{[
        { value: '30+', label: 'Years of Self-Governance', sub: 'ప్రజాస్వామ్య పాలన', icon: 'people' },
        { value: '100%', label: 'Tap Water Coverage', sub: 'ఇంటింటికీ తాగునీరు', icon: 'water' },
        { value: '15+', label: 'Civic Development Projects', sub: 'గ్రామ అభివృద్ధి పనులు', icon: 'leaf' },
      ].map((stat, i) => <div key={stat.label} className={`flex items-center justify-center gap-4 ${i ? 'md:border-l md:border-[#d9dac8]' : ''}`}><div className="flex h-12 w-12 items-center justify-center rounded-full border border-[#d9ddc8] text-[#60784b]"><Icon name={stat.icon as IconName} className="!h-6 !w-6" /></div><div><p className="font-serif text-[32px] leading-none text-[#3f6246]">{stat.value}</p><p className="mt-2 text-xs font-medium text-[#545b46]">{stat.label}</p><p lang="te" className="mt-1.5 font-[Noto_Serif_Telugu] text-xs text-[#70745d]">{stat.sub}</p></div></div>)}</div>
    </section>

    <footer className="relative bg-[#f5f0e7]">
      <div aria-hidden="true" className="h-2 border-y border-[#c8a575]/40 bg-[repeating-linear-gradient(135deg,transparent,transparent_8px,#c8a57550_8px,#c8a57550_9px,transparent_9px,transparent_16px)]" />
      <div className="mx-auto grid max-w-[1184px] gap-8 px-5 py-9 md:grid-cols-[1.3fr_1fr_auto] md:px-8">
        <div className="flex items-start gap-3"><Emblem small /><div><h2 className="font-serif text-lg text-[#4c412f]">Peddapadu Gram Panchayat</h2><p className="mt-2 max-w-64 text-sm leading-6 text-[#776b58]">A legacy of leadership.<br />A commitment to our people.</p></div></div>
        <div><h2 className="mb-3 text-xs font-semibold tracking-[.12em] text-[#756145]">GRAM SACHIVALAYAM</h2><p className="flex items-start gap-2 text-sm leading-6 text-[#746954]"><Icon name="pin" className="mt-1 !h-4 !w-4" />Peddapadu, Andhra Pradesh, India</p><a href="tel:1902" className={`mt-1 inline-flex items-center gap-2 text-sm text-[#746954] ${control}`}><Icon name="phone" className="!h-4 !w-4" />Citizen Helpline: <strong className="font-medium text-[#9c4533]">1902</strong></a></div>
        <div><h2 className="mb-1 text-xs font-semibold tracking-[.12em] text-[#756145]">CITIZEN CORNER</h2>{['Right to Information', 'Gram Sabha'].map(label => <button key={label} onClick={() => setInfo(info === label ? null : label)} aria-expanded={info === label} className={`${control} flex w-full items-center justify-between gap-6 text-sm text-[#746954]`}>{label}<Icon name="arrow" className="!h-4 !w-4" /></button>)}</div>
        {info && <div className="rounded-lg border border-[#dacebb] bg-[#fffcf6] p-5 md:col-span-3" role="region" aria-label={info}><h3 className="font-serif text-lg text-[#9c4533]">{info}</h3><p className="mt-2 text-sm leading-7 text-[#746954]">{info === 'Gram Sabha' ? 'Contact the Gram Sachivalayam to confirm the next Gram Sabha meeting, agenda, and venue. All village residents are encouraged to participate.' : 'For public records and RTI application guidance, visit the Gram Sachivalayam and ask for the designated Public Information Officer.'}</p><p className="mt-2 text-xs text-[#746954]">This is an informational preview; no official records are connected.</p></div>}
      </div>
      <div className="border-t border-[#e3dbcd] px-5 py-4 text-center text-xs leading-6 text-[#7d715f]">© {new Date().getFullYear()} Peddapadu Gram Panchayat <span className="mx-2">·</span> Celebrating service, preserving our legacy.</div>
    </footer>
  </div>;
}
