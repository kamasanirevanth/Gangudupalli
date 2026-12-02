import React, { useEffect, useState } from 'react';
import { NavLink } from 'react-router-dom';
import { Building2, IndianRupee, Landmark, Moon, ScrollText, Sun, Users, Activity, type LucideIcon } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { DEFAULT_NAV_ITEMS, fetchNavigationItems, type NavigationItem } from '../services/gpData';

const ICONS: Record<string, LucideIcon> = { IndianRupee, Building2, Landmark, ScrollText, Users, Activity };

export const HeritageNavbar: React.FC = () => {
  const { language, setLanguage, theme, toggleTheme } = useApp();
  const [navItems, setNavItems] = useState<NavigationItem[]>(DEFAULT_NAV_ITEMS);

  useEffect(() => {
    let active = true;
    void fetchNavigationItems().then((items) => { if (active) setNavItems(items); });
    return () => { active = false; };
  }, []);

  const visibleItems = navItems.filter((item) => item.enabled).sort((a, b) => a.order - b.order);

  return (
    <>
      <div aria-hidden="true" className="h-1.5 w-full bg-gradient-to-r from-[#15803D] via-[#D97706] via-50% to-[#B91C1C]" />
      <header className="sticky top-0 z-40 border-b border-amber-200/80 bg-[#FDFBF7]/90 backdrop-blur-md dark:border-stone-800 dark:bg-[#131714]/90">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
          <NavLink to="/" className="group flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#B45309] to-[#7C2D12] text-amber-50 shadow-md transition group-hover:scale-105"><Landmark className="h-5 w-5" /></div>
            <div>
              <h1 className="font-heritage text-lg leading-tight font-bold text-[#7C2D12] dark:text-amber-300">{language === 'te' ? 'గంగుడుపల్లి గ్రామ పంచాయతీ' : 'Gangudupalli Gram Panchayat'}</h1>
              <p className="text-[11px] font-medium text-stone-600 dark:text-stone-400">{language === 'te' ? 'చంద్రగిరి మండలం • తిరుపతి జిల్లా' : 'Chandragiri Mandal • Tirupati District'}</p>
            </div>
          </NavLink>
          <nav className="hidden items-center gap-1 md:flex" aria-label="Primary">
            {visibleItems.map((item) => {
              const Icon = ICONS[item.icon] ?? Landmark;
              return <NavLink key={item.id} to={item.to} end={item.to === '/'} className={({ isActive }) =>
                'inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-sm font-semibold transition active:scale-95 ' +
                (isActive ? 'bg-amber-600 text-white shadow-sm' : 'text-stone-700 hover:bg-amber-100/70 dark:text-stone-200 dark:hover:bg-stone-800')}>
                <Icon className="h-4 w-4" />{language === 'te' ? item.labelTe : item.labelEn}
              </NavLink>;
            })}
          </nav>
          <div className="flex items-center gap-2">
            <div role="group" aria-label="Language switch" className="flex rounded-full border border-amber-300 bg-amber-50 p-0.5 dark:border-stone-700 dark:bg-stone-800">
              <button type="button" onClick={() => setLanguage('te')} className={'min-h-[32px] rounded-full px-3 text-xs font-bold transition ' + (language === 'te' ? 'bg-[#7C2D12] text-white shadow-sm' : 'text-amber-900 dark:text-stone-300')}>తెలుగు</button>
              <button type="button" onClick={() => setLanguage('en')} className={'min-h-[32px] rounded-full px-3 text-xs font-bold transition ' + (language === 'en' ? 'bg-[#7C2D12] text-white shadow-sm' : 'text-amber-900 dark:text-stone-300')}>EN</button>
            </div>
            <button type="button" onClick={toggleTheme} aria-label="Toggle color theme" className="flex h-9 w-9 items-center justify-center rounded-full border border-amber-200 bg-white text-amber-900 shadow-sm transition hover:bg-amber-50 active:scale-95 dark:border-stone-700 dark:bg-stone-800 dark:text-amber-300">
              {theme === 'light' ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
            </button>
          </div>
        </div>
      </header>
      <nav aria-label="Mobile Navigation" className="fixed right-0 bottom-0 left-0 z-40 border-t border-amber-200/80 bg-[#FDFBF7]/95 backdrop-blur-md md:hidden dark:border-stone-800 dark:bg-[#131714]/95" style={{ paddingBottom: 'var(--safe-bottom)' }}>
        <div className={'grid grid-cols-' + Math.min(Math.max(visibleItems.length, 1), 5)}>
          {visibleItems.slice(0, 5).map((item) => {
            const Icon = ICONS[item.icon] ?? Landmark;
            return <NavLink key={item.id} to={item.to} end={item.to === '/'} className={({ isActive }) =>
              'flex min-h-[56px] flex-col items-center justify-center gap-0.5 text-[11px] font-semibold transition active:scale-95 ' +
              (isActive ? 'text-[#B45309] dark:text-amber-400' : 'text-stone-500 dark:text-stone-400')}>
              <Icon className="h-5 w-5" /><span>{language === 'te' ? item.labelTe : item.labelEn}</span>
            </NavLink>;
          })}
        </div>
      </nav>
    </>
  );
};
