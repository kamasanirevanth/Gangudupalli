import React from 'react';
import { useApp } from '../context/AppContext';

export const SiteDisclaimerFooter: React.FC = () => {
  const { language } = useApp();
  return <footer className="border-t border-amber-200 bg-[#f5efe4] px-4 py-5 text-center text-[#594638] dark:border-stone-800 dark:bg-[#171d19] dark:text-stone-300"><p className="mx-auto max-w-4xl text-xs leading-6 sm:text-sm">{language === 'te' ? 'ఇది గంగుడుపల్లి గ్రామ పంచాయతీ అధికారిక వెబ్‌సైట్ కాదు. అధికారిక సమాచారం కోసం దయచేసి పంచాయతీ కార్యాలయాన్ని సంప్రదించండి.' : 'This is not an official page of Gangudupalli Gram Panchayat. For any official information, please contact the Panchayat Office.'}</p><p className="mt-1 text-[10px] text-stone-500">{language === 'te' ? 'సమాచార ప్రయోజనాల కోసం మాత్రమే' : 'For informational purposes only'}</p></footer>;
};
