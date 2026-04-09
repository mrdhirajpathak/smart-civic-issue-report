import React, { useState } from 'react';
import { LanguageProvider, useLanguage } from '@/lib/LanguageContext';
import { AuthProvider, useAuth } from '@/lib/AuthContext';
import { Dashboard } from '@/components/Dashboard';
import { IssueForm } from '@/components/IssueForm';
import { AuthModal } from '@/components/AuthModal';
import { Toaster } from '@/components/ui/sonner';
import { Button } from '@/components/ui/button';
import { PlusCircle, LayoutDashboard, Globe, LogIn, LogOut, User as UserIcon } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

function AppContent() {
  const { t, language, setLanguage } = useLanguage();
  const { user, logout } = useAuth();
  const [activeTab, setActiveTab] = useState<'dashboard' | 'report'>('dashboard');
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);

  const handleReportClick = () => {
    if (!user) {
      setIsAuthModalOpen(true);
    } else {
      setActiveTab('report');
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans selection:bg-sky-500/30">
      {/* Header */}
      <header className="sticky top-0 z-40 w-full border-b border-slate-200 bg-white/80 backdrop-blur-md">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-sky-500 flex items-center justify-center shadow-sm">
              <MapPinIcon className="w-5 h-5 text-white" />
            </div>
            <h1 className="text-xl font-bold text-slate-900 hidden sm:block">
              {t('app.title')}
            </h1>
          </div>

          <div className="flex items-center gap-2 sm:gap-4">
            <nav className="flex items-center gap-1 bg-slate-100 p-1 rounded-lg border border-slate-200">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setActiveTab('dashboard')}
                className={`h-8 px-3 rounded-md transition-all ${activeTab === 'dashboard' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-900 hover:bg-white/50'}`}
              >
                <LayoutDashboard className="w-4 h-4 sm:mr-2" />
                <span className="hidden sm:inline">{t('nav.dashboard')}</span>
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={handleReportClick}
                className={`h-8 px-3 rounded-md transition-all ${activeTab === 'report' ? 'bg-sky-500 text-white shadow-sm hover:bg-sky-600' : 'text-slate-500 hover:text-slate-900 hover:bg-white/50'}`}
              >
                <PlusCircle className="w-4 h-4 sm:mr-2" />
                <span className="hidden sm:inline">{t('nav.report')}</span>
              </Button>
            </nav>

            <div className="flex items-center gap-2 border-l border-slate-200 pl-2 sm:pl-4">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setLanguage(language === 'en' ? 'hi' : 'en')}
                className="h-9 px-3 rounded-lg bg-white border-slate-200 text-slate-600 hover:bg-slate-50 hover:text-sky-600 transition-colors flex items-center gap-2"
                title="Toggle Language"
              >
                <Globe className="w-4 h-4" />
                <span className="text-xs font-bold">
                  {language === 'en' ? 'हिंदी' : 'English'}
                </span>
              </Button>

              {user ? (
                <div className="flex items-center gap-2">
                  <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 bg-slate-50 rounded-lg border border-slate-200">
                    <UserIcon className="w-4 h-4 text-sky-500" />
                    <span className="text-sm font-medium text-slate-700 truncate max-w-[120px]">
                      {user.isAnonymous ? 'Guest User' : (user.displayName || user.email || 'User')}
                    </span>
                  </div>
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={logout}
                    className="h-9 w-9 rounded-lg bg-white border-slate-200 text-slate-400 hover:bg-rose-50 hover:text-rose-600 hover:border-rose-200 transition-all"
                    title="Sign Out"
                  >
                    <LogOut className="w-4 h-4" />
                  </Button>
                </div>
              ) : (
                <Button
                  variant="default"
                  size="sm"
                  onClick={() => setIsAuthModalOpen(true)}
                  className="h-9 bg-sky-500 hover:bg-sky-600 text-white shadow-sm"
                >
                  <LogIn className="w-4 h-4 sm:mr-2" />
                  <span className="hidden sm:inline">Sign In</span>
                </Button>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        <AnimatePresence mode="wait">
          {activeTab === 'dashboard' ? (
            <motion.div
              key="dashboard"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              <div className="mb-8">
                <h2 className="text-3xl font-bold text-slate-900 tracking-tight mb-2">{t('nav.dashboard')}</h2>
                <p className="text-slate-500">{t('app.subtitle')}</p>
              </div>
              <Dashboard />
            </motion.div>
          ) : (
            <motion.div
              key="report"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              <IssueForm onSuccess={() => setActiveTab('dashboard')} />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      <AuthModal isOpen={isAuthModalOpen} onClose={() => setIsAuthModalOpen(false)} />
    </div>
  );
}

function MapPinIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
      <circle cx="12" cy="10" r="3" />
    </svg>
  )
}

export default function App() {
  return (
    <AuthProvider>
      <LanguageProvider>
        <AppContent />
        <Toaster theme="light" position="bottom-right" />
      </LanguageProvider>
    </AuthProvider>
  );
}
