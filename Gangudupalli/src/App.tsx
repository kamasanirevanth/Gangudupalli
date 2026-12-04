import React, { Suspense, lazy, useEffect } from 'react';
import { BrowserRouter, Link, Route, Routes } from 'react-router-dom';
import { HeritageNavbar } from './components/HeritageNavbar';
import { TeluguPingLoader } from './components/TeluguPingLoader';
import { AppProvider, useApp } from './context/AppContext';
import { recordVisitorOncePerDay } from './services/gpData';
import { WhatsNewDisplay } from './components/WhatsNewDisplay';
import { SiteDisclaimerFooter } from './components/SiteDisclaimerFooter';
const SarpanchRoll = lazy(() => import('./pages/SarpanchRoll'));
const AdminDashboard = lazy(() => import('./pages/AdminDashboard'));


const FundsDashboard = lazy(() =>
  import('./pages/FundsDashboard').then((m) => ({ default: m.FundsDashboard }))
);
const SecretariatStaff = lazy(() =>
  import('./pages/SecretariatStaff').then((m) => ({ default: m.SecretariatStaff }))
);
const Representatives = lazy(() =>
  import('./pages/Representatives').then((m) => ({ default: m.Representatives }))
);
const VillageHeritage = lazy(() =>
  import('./pages/VillageHeritage').then((m) => ({ default: m.VillageHeritage }))
);

const NotFoundPage: React.FC = () => {
  const { language } = useApp();
  return (
    <div className="mx-auto max-w-md px-4 py-20 text-center">
      <p className="text-6xl font-extrabold text-amber-700">404</p>
      <h2 className="mt-2 text-xl font-bold">
        {language === 'te' ? 'పేజీ కనుగొనబడలేదు' : 'Page Not Found'}
      </h2>
      <Link
        to="/"
        className="mt-5 inline-flex min-h-[44px] items-center rounded-xl bg-amber-600 px-5 text-sm font-bold text-white"
      >
        {language === 'te' ? 'ప్రధాన పేజీకి వెళ్ళండి' : 'Return Home'}
      </Link>
    </div>
  );
};

const AppShell: React.FC = () => {
  const { language } = useApp();
  useEffect(() => { void recordVisitorOncePerDay(); }, []);
  return (
    <div className="bg-muggu-pattern min-h-[100dvh] pb-safe-nav md:pb-8">
      <HeritageNavbar />
      <WhatsNewDisplay />
      <main>
        <Suspense fallback={<TeluguPingLoader isLoading={true} language={language} />}>
          <Routes>
            <Route path="/" element={<FundsDashboard />} />
            <Route path="/staff" element={<SecretariatStaff />} />
            <Route path="/representatives" element={<Representatives />} />
            <Route path="/heritage" element={<VillageHeritage />} />
            <Route path="/sarpanches" element={<SarpanchRoll />} />
            <Route path="/admin" element={<AdminDashboard />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </Suspense>
      </main>
      <SiteDisclaimerFooter />
    </div>
  );
};

export default function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <AppShell />
      </BrowserRouter>
    </AppProvider>
  );
}