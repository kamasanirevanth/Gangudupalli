// src/pages/VillageHeritage.tsx
import React from 'react';
import { PhoneCall, Sparkles, Sprout, Sun } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { PANCHAYAT_RAJ_FACTS } from '../data/panchayatFactsTe';

export const VillageHeritage: React.FC = () => {
  const { language } = useApp();

  return (
    <section className="mx-auto max-w-6xl space-y-6 px-4 py-6">
      <div className="rounded-2xl border border-amber-200 bg-gradient-to-br from-[#FFFBEB] to-[#FEF3C7] p-6 dark:border-amber-900/50 dark:from-[#1E241E] dark:to-[#1B1713]">
        <div className="inline-flex items-center gap-1.5 rounded-full bg-amber-600/15 px-3 py-1 text-xs font-bold text-amber-900 dark:text-amber-300">
          <Sprout className="h-3.5 w-3.5" />
          {language === 'te' ? 'తెలుగు గ్రామ సంస్కృతి & వారసత్వం' : 'Telugu Village Culture & Heritage'}
        </div>
        <h2 className="font-heritage mt-2 text-2xl font-bold text-[#7C2D12] sm:text-3xl dark:text-amber-200">
          {language === 'te' ? 'మన గంగుడుపల్లి — ఐక్యత, సంప్రదాయం, అభివృద్ధి' : 'Our Gangudupalli — Unity, Tradition & Progress'}
        </h2>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-stone-700 dark:text-stone-300">
          {language === 'te'
            ? 'తిరుపతి జిల్లా, చంద్రగిరి మండలంలోని గంగుడుపల్లి గ్రామ పంచాయతీ పచ్చని పంటపొలాలు, సంక్రాంతి ముగ్గులు, ఉగాది పచ్చడి, గ్రామ సభల ఐక్యత మరియు పారదర్శక గ్రామ పరిపాలనకు ప్రతీక.'
            : 'Located in Chandragiri Mandal of Tirupati District, Gangudupalli celebrates Telugu rural traditions—Sankranti Muggulu, Ugadi festivities, agrarian harmony, and transparent Gram Sabha governance.'}
        </p>
      </div>

      {/* Citizen Helplines */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {[
          { titleTe: 'ప్రజా ఫిర్యాదుల వేదిక (PGRS)', titleEn: 'Citizen Grievance Helpline', num: '1902' },
          { titleTe: 'అత్యవసర వైద్య సహాయం', titleEn: 'Emergency Ambulance', num: '108' },
          { titleTe: 'పోలీసు / అత్యవసర సహాయం', titleEn: 'Emergency Response', num: '112' }
        ].map((h) => (
          <a
            key={h.num}
            href={`tel:${h.num}`}
            className="heritage-card flex items-center justify-between rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4 dark:border-emerald-900/50 dark:bg-emerald-950/30"
          >
            <div>
              <p className="text-xs font-semibold text-emerald-900 dark:text-emerald-200">
                {language === 'te' ? h.titleTe : h.titleEn}
              </p>
              <p className="text-xl font-extrabold text-emerald-700 tabular-nums dark:text-emerald-400">
                {h.num}
              </p>
            </div>
            <PhoneCall className="h-5 w-5 text-emerald-700 dark:text-emerald-400" />
          </a>
        ))}
      </div>

      {/* Complete Telugu Panchayat Raj Act Knowledge Library */}
      <div>
        <h3 className="mb-3 flex items-center gap-2 text-lg font-bold text-[#7C2D12] dark:text-amber-300">
          <Sparkles className="h-5 w-5 text-amber-600" />
          {language === 'te'
            ? 'పంచాయతీ రాజ్ చట్టం — పౌరులు తెలుసుకోవలసిన విషయాలు'
            : 'Panchayati Raj Act — Citizen Knowledge Library'}
        </h3>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {PANCHAYAT_RAJ_FACTS.map((fact) => (
            <article
              key={fact.id}
              className="rounded-2xl border border-amber-200/80 bg-white p-4 shadow-xs dark:border-stone-800 dark:bg-stone-900"
            >
              <div className="mb-1 flex items-center justify-between text-xs font-bold text-amber-800 dark:text-amber-300">
                <span className="inline-flex items-center gap-1">
                  <Sun className="h-3.5 w-3.5" />
                  {fact.categoryTe}
                </span>
                <span className="font-normal text-stone-400">{fact.reference}</span>
              </div>
              <p className="text-sm leading-relaxed text-stone-800 dark:text-stone-100">
                {fact.factTe}
              </p>
              {language === 'en' && (
                <p className="mt-1.5 text-xs text-stone-500 dark:text-stone-400">{fact.factEn}</p>
              )}
            </article>
          ))}
        </div>
      </div>
    </section>
  );
};