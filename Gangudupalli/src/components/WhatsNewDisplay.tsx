import React, { useEffect, useState } from 'react';
import { X, Megaphone } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { fetchWhatsNewItems, type WhatsNewItem } from '../services/gpData';

export const WhatsNewDisplay: React.FC = () => {
  const { language } = useApp();
  const [items, setItems] = useState<WhatsNewItem[]>([]);
  const [dialogItem, setDialogItem] = useState<WhatsNewItem | null>(null);
  useEffect(() => {
    let active = true;
    void fetchWhatsNewItems().then((next) => {
      if (!active) return;
      setItems(next);
      const dialog = next.find((item) => item.displayType === 'dialog');
      if (dialog) { try { if (window.sessionStorage.getItem('gp_whatsnew_dismissed_' + dialog.id) !== '1') setDialogItem(dialog); } catch { setDialogItem(dialog); } }
    });
    return () => { active = false; };
  }, []);
  const tickerItems = items.filter((item) => item.displayType === 'ticker');
  const dismissDialog = () => { if (dialogItem) { try { window.sessionStorage.setItem('gp_whatsnew_dismissed_' + dialogItem.id, '1'); } catch { /* Storage unavailable. */ } } setDialogItem(null); };
  return <>
    {tickerItems.length > 0 && <section aria-label={language === 'te' ? 'తాజా సమాచారం' : 'Latest updates'} className="relative z-30 overflow-hidden border-b border-amber-300 bg-[#fff3d7] text-[#5b3212]"><div className="flex min-h-10 items-center gap-3 px-3"><span className="z-10 inline-flex shrink-0 items-center gap-1.5 rounded-md bg-[#8b3d22] px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide text-white"><Megaphone className="h-3.5 w-3.5" />{language === 'te' ? 'తాజా సమాచారం' : "What's new"}</span><div className="min-w-0 flex-1 overflow-hidden"><div className="gp-news-track flex w-max items-center gap-12 whitespace-nowrap py-2 text-xs font-semibold" tabIndex={0}>{[...tickerItems, ...tickerItems].map((item, index) => <span key={item.id + '-' + index} className="inline-flex items-center gap-2"><strong>{language === 'te' ? item.titleTe : item.titleEn}</strong><span>{language === 'te' ? item.messageTe : item.messageEn}</span><span aria-hidden="true" className="text-amber-700">◆</span></span>)}</div></div></div></section>}
    {dialogItem && <div className="fixed inset-0 z-[90] flex items-center justify-center bg-black/55 p-4 backdrop-blur-sm" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) dismissDialog(); }}><section role="dialog" aria-modal="true" aria-labelledby="gp-news-dialog-title" className="w-full max-w-lg rounded-3xl border border-amber-200 bg-[#fffdf8] p-6 text-stone-800 shadow-2xl sm:p-8"><div className="flex items-start justify-between gap-4"><div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-amber-100 text-amber-800"><Megaphone className="h-5 w-5" /></div><button type="button" onClick={dismissDialog} className="flex h-10 w-10 items-center justify-center rounded-full text-stone-500 hover:bg-stone-100" aria-label={language === 'te' ? 'మూసివేయి' : 'Close announcement'}><X className="h-5 w-5" /></button></div><p className="mt-5 text-[11px] font-bold uppercase tracking-[.18em] text-[#9b4638]">{language === 'te' ? 'ప్రకటన' : 'Announcement'}</p><h2 id="gp-news-dialog-title" className="mt-2 text-2xl font-bold">{language === 'te' ? dialogItem.titleTe : dialogItem.titleEn}</h2><p className="mt-3 whitespace-pre-wrap text-sm leading-7 text-stone-600">{language === 'te' ? dialogItem.messageTe : dialogItem.messageEn}</p><button type="button" onClick={dismissDialog} className="mt-7 min-h-11 w-full rounded-xl bg-[#9b4638] px-5 text-sm font-semibold text-white hover:bg-[#7d372c]">{language === 'te' ? 'అర్థమైంది' : 'Got it'}</button></section></div>}
  </>;
};
