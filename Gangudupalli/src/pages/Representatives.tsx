import React from 'react';
import { Copy, Phone } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { REPRESENTATIVES } from '../data/representatives';

export const Representatives: React.FC = () => {
  const { language, showToast } = useApp();
  const featured = REPRESENTATIVES.filter((r) => r.featured);
  const wardMembers = REPRESENTATIVES.filter((r) => !r.featured);

  const renderCard = (rep: (typeof REPRESENTATIVES)[number], large = false) => (
    <article
      key={rep.id}
      className={`heritage-card flex flex-col items-center rounded-2xl border bg-white p-5 text-center shadow-sm dark:bg-stone-900 ${
        large
          ? 'border-amber-400/80 ring-2 ring-amber-200/50 dark:border-amber-700'
          : 'border-amber-200/70 dark:border-stone-800'
      }`}
    >
      <img
        src={rep.photo}
        alt={rep.nameEn}
        loading="lazy"
        className={`${
          large ? 'h-32 w-32' : 'h-24 w-24'
        } rounded-2xl border-2 border-amber-300 object-cover shadow-sm`}
      />
      <span className="mt-3 rounded-full bg-amber-100 px-3 py-0.5 text-xs font-bold text-amber-950 dark:bg-amber-950/60 dark:text-amber-200">
        {language === 'te' ? rep.roleTe : rep.roleEn}
      </span>
      <h3 className="mt-1.5 text-base font-bold text-stone-900 dark:text-white">
        {language === 'te' ? rep.nameTe : rep.nameEn}
      </h3>
      <div className="mt-3 flex w-full gap-2">
        <a
          href={`tel:${rep.phone.replace(/\s+/g, '')}`}
          className="inline-flex min-h-[42px] flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#7C2D12] px-3 text-xs font-bold text-white hover:bg-[#9A3412] active:scale-95"
        >
          <Phone className="h-3.5 w-3.5" />
          {rep.phone}
        </a>
        <button
          type="button"
          aria-label="Copy phone"
          onClick={() => {
            navigator.clipboard?.writeText(rep.phone);
            showToast(language === 'te' ? 'నంబర్ కాపీ చేయబడింది' : 'Phone copied');
          }}
          className="flex h-[42px] w-[42px] items-center justify-center rounded-xl border border-stone-200 bg-stone-50 text-stone-700 dark:border-stone-700 dark:bg-stone-800 dark:text-stone-200"
        >
          <Copy className="h-4 w-4" />
        </button>
      </div>
    </article>
  );

  return (
    <section className="mx-auto max-w-6xl px-4 py-6">
      <h2 className="font-heritage text-2xl font-bold text-[#7C2D12] dark:text-amber-300">
        {language === 'te' ? 'గ్రామ ప్రజా ప్రతినిధులు' : 'Elected People Representatives'}
      </h2>
      <p className="mt-1 mb-6 text-sm text-stone-600 dark:text-stone-400">
        {language === 'te'
          ? 'గంగుడుపల్లి గ్రామ పంచాయతీ సర్పంచ్, ఉప-సర్పంచ్ మరియు వార్డు సభ్యుల సంప్రదింపు వివరాలు.'
          : 'Contact directory of Sarpanch, Upa-Sarpanch, and Ward Members of Gangudupalli.'}
      </p>

      {/* Featured Leadership Row */}
      <div className="mb-8 grid grid-cols-1 gap-5 sm:grid-cols-2">
        {featured.map((rep) => renderCard(rep, true))}
      </div>

      {/* Ward Members Grid */}
      <h3 className="mb-4 text-lg font-bold text-stone-800 dark:text-stone-200">
        {language === 'te' ? 'వార్డు సభ్యులు' : 'Ward Members'}
      </h3>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
        {wardMembers.map((rep) => renderCard(rep, false))}
      </div>
    </section>
  );
};