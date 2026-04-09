import React, { createContext, useContext, useState, ReactNode } from 'react';

type Language = 'en' | 'hi';

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string) => string;
}

const translations: Record<Language, Record<string, string>> = {
  en: {
    'app.title': 'Smart Civic Issue Tracker',
    'app.subtitle': 'Report, track, and manage real-world civic problems in your city.',
    'nav.dashboard': 'Dashboard',
    'nav.report': 'Report Issue',
    'nav.analytics': 'Analytics',
    'filter.all': 'All Issues',
    'filter.pending': 'Pending',
    'filter.inProgress': 'In Progress',
    'filter.resolved': 'Resolved',
    'sort.newest': 'Newest First',
    'sort.oldest': 'Oldest First',
    'sort.mostVoted': 'Most Voted',
    'category.pothole': 'Pothole',
    'category.garbage': 'Garbage',
    'category.water': 'Water Leakage',
    'category.infrastructure': 'Infrastructure',
    'category.other': 'Other',
    'status.pending': 'Pending',
    'status.in-progress': 'In Progress',
    'status.resolved': 'Resolved',
    'priority.low': 'Low',
    'priority.medium': 'Medium',
    'priority.high': 'High',
    'form.title': 'Report a New Issue',
    'form.issueTitle': 'Issue Title',
    'form.issueTitlePlaceholder': 'E.g., Large pothole on Main St',
    'form.description': 'Description',
    'form.descriptionPlaceholder': 'Provide details about the issue...',
    'form.category': 'Category',
    'form.location': 'Location',
    'form.locationPlaceholder': 'E.g., 123 Main St, near the park',
    'form.priority': 'Priority',
    'form.submit': 'Submit Report',
    'form.submitting': 'Submitting...',
    'form.success': 'Issue reported successfully!',
    'form.error': 'Failed to report issue. Please try again.',
    'issue.reportedBy': 'Reported by Anonymous',
    'issue.upvote': 'Upvote',
    'issue.upvoted': 'Upvoted',
    'analytics.total': 'Total Issues',
    'analytics.resolved': 'Resolved',
    'analytics.pending': 'Pending',
    'analytics.resolutionRate': 'Resolution Rate',
    'analytics.topCategory': 'Top Category',
    'empty.title': 'No issues found',
    'empty.description': 'Be the first to report an issue in your area.',
    'search.placeholder': 'Search issues...',
    'confirm.delete': 'Are you sure you want to delete this report?',
  },
  hi: {
    'app.title': 'स्मार्ट नागरिक समस्या ट्रैकर',
    'app.subtitle': 'अपने शहर में नागरिक समस्याओं की रिपोर्ट करें, ट्रैक करें और प्रबंधित करें।',
    'nav.dashboard': 'डैशबोर्ड',
    'nav.report': 'समस्या दर्ज करें',
    'nav.analytics': 'एनालिटिक्स',
    'filter.all': 'सभी समस्याएं',
    'filter.pending': 'लंबित',
    'filter.inProgress': 'प्रगति पर',
    'filter.resolved': 'हल हो गया',
    'sort.newest': 'सबसे नया पहले',
    'sort.oldest': 'सबसे पुराना पहले',
    'sort.mostVoted': 'सबसे ज्यादा वोट',
    'category.pothole': 'गड्ढा',
    'category.garbage': 'कचरा',
    'category.water': 'पानी का रिसाव',
    'category.infrastructure': 'बुनियादी ढांचा',
    'category.other': 'अन्य',
    'status.pending': 'लंबित',
    'status.in-progress': 'प्रगति पर',
    'status.resolved': 'हल हो गया',
    'priority.low': 'कम',
    'priority.medium': 'मध्यम',
    'priority.high': 'उच्च',
    'form.title': 'नई समस्या दर्ज करें',
    'form.issueTitle': 'समस्या का शीर्षक',
    'form.issueTitlePlaceholder': 'उदा. मुख्य सड़क पर बड़ा गड्ढा',
    'form.description': 'विवरण',
    'form.descriptionPlaceholder': 'समस्या के बारे में विवरण प्रदान करें...',
    'form.category': 'श्रेणी',
    'form.location': 'स्थान',
    'form.locationPlaceholder': 'उदा. 123 मुख्य सड़क, पार्क के पास',
    'form.priority': 'प्राथमिकता',
    'form.submit': 'रिपोर्ट जमा करें',
    'form.submitting': 'जमा कर रहा है...',
    'form.success': 'समस्या सफलतापूर्वक दर्ज की गई!',
    'form.error': 'समस्या दर्ज करने में विफल। कृपया पुनः प्रयास करें।',
    'issue.reportedBy': 'अनाम द्वारा रिपोर्ट किया गया',
    'issue.upvote': 'अपवोट',
    'issue.upvoted': 'अपवोट किया गया',
    'analytics.total': 'कुल समस्याएं',
    'analytics.resolved': 'हल हो गया',
    'analytics.pending': 'लंबित',
    'analytics.resolutionRate': 'समाधान दर',
    'analytics.topCategory': 'शीर्ष श्रेणी',
    'empty.title': 'कोई समस्या नहीं मिली',
    'empty.description': 'अपने क्षेत्र में समस्या दर्ज करने वाले पहले व्यक्ति बनें।',
    'search.placeholder': 'समस्याएं खोजें...',
    'confirm.delete': 'क्या आप वाकई इस रिपोर्ट को हटाना चाहते हैं?',
  }
};

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const LanguageProvider = ({ children }: { children: ReactNode }) => {
  const [language, setLanguage] = useState<Language>('en');

  const t = (key: string): string => {
    return translations[language][key] || key;
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};
