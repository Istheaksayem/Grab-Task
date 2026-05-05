'use client';

import { useState, useEffect } from 'react';
import { ArrowLeft, Globe, Check } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import toast from 'react-hot-toast';

export default function SelectLanguagePage() {
  const router = useRouter();
  const { data: session, status } = useSession();
  const [selectedLanguage, setSelectedLanguage] = useState('en');

  const languages = [
    { code: 'en', name: 'English', nativeName: 'English', flag: '🇺🇸' },
    { code: 'bn', name: 'Bengali', nativeName: 'বাংলা', flag: '🇧🇩' },
    { code: 'hi', name: 'Hindi', nativeName: 'हिन्दी', flag: '🇮🇳' },
    { code: 'es', name: 'Spanish', nativeName: 'Español', flag: '🇪🇸' },
    { code: 'fr', name: 'French', nativeName: 'Français', flag: '🇫🇷' },
    { code: 'de', name: 'German', nativeName: 'Deutsch', flag: '🇩🇪' },
    { code: 'zh', name: 'Chinese', nativeName: '中文', flag: '🇨🇳' },
    { code: 'ja', name: 'Japanese', nativeName: '日本語', flag: '🇯🇵' },
    { code: 'ko', name: 'Korean', nativeName: '한국어', flag: '🇰🇷' },
    { code: 'ar', name: 'Arabic', nativeName: 'العربية', flag: '🇸🇦' },
    { code: 'pt', name: 'Portuguese', nativeName: 'Português', flag: '🇵🇹' },
    { code: 'ru', name: 'Russian', nativeName: 'Русский', flag: '🇷🇺' },
  ];

  useEffect(() => {
    // Load saved language from localStorage
    const savedLanguage = localStorage.getItem('preferredLanguage') || 'en';
    setSelectedLanguage(savedLanguage);
  }, []);

  const handleLanguageSelect = (languageCode) => {
    setSelectedLanguage(languageCode);
    localStorage.setItem('preferredLanguage', languageCode);
    
    const language = languages.find(lang => lang.code === languageCode);
    toast.success(`✅ Language changed to ${language.nativeName}`, {
      icon: language.flag,
      duration: 2000,
    });

    // In a real app, you would trigger a language change here
    // For now, we'll just show a success message
    setTimeout(() => {
      router.back();
    }, 1500);
  };

  if (status === 'loading') {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-teal-700 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  if (status === 'unauthenticated') {
    router.push('/login');
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-gradient-to-r from-teal-600 to-cyan-600 text-white sticky top-0 z-50 shadow-lg">
        <div className="flex items-center justify-between px-4 py-4">
          <button
            onClick={() => router.back()}
            className="p-2 hover:bg-white/10 rounded-lg transition-all"
          >
            <ArrowLeft size={24} />
          </button>
          <h1 className="text-xl font-bold tracking-wide">SELECT LANGUAGE</h1>
          <div className="w-10"></div>
        </div>
      </header>

      <div className="max-w-2xl mx-auto px-4 py-6 space-y-6 pb-24">
        {/* Info Card */}
        <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
          <div className="flex items-start gap-3">
            <Globe className="text-blue-600 flex-shrink-0 mt-1" size={20} />
            <div>
              <h4 className="font-semibold text-blue-900 mb-1">Choose Your Language</h4>
              <p className="text-sm text-blue-700">
                Select your preferred language for the application interface. 
                Your choice will be saved automatically.
              </p>
            </div>
          </div>
        </div>

        {/* Language List */}
        <div className="bg-white rounded-xl shadow-md overflow-hidden">
          <div className="bg-gradient-to-r from-teal-500 to-cyan-500 px-6 py-4">
            <h3 className="text-white font-bold text-lg">Available Languages</h3>
          </div>
          
          <div className="divide-y divide-gray-200">
            {languages.map((language) => (
              <button
                key={language.code}
                onClick={() => handleLanguageSelect(language.code)}
                className={`w-full px-6 py-4 flex items-center justify-between hover:bg-gray-50 transition-all ${
                  selectedLanguage === language.code ? 'bg-teal-50' : ''
                }`}
              >
                <div className="flex items-center gap-4">
                  <span className="text-3xl">{language.flag}</span>
                  <div className="text-left">
                    <p className="font-semibold text-gray-900">{language.nativeName}</p>
                    <p className="text-sm text-gray-500">{language.name}</p>
                  </div>
                </div>
                {selectedLanguage === language.code && (
                  <div className="flex items-center gap-2 text-teal-600">
                    <Check size={24} strokeWidth={3} />
                    <span className="text-sm font-semibold">Selected</span>
                  </div>
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Note */}
        <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4">
          <div className="flex items-start gap-3">
            <Globe className="text-yellow-600 flex-shrink-0 mt-1" size={20} />
            <div>
              <h4 className="font-semibold text-yellow-900 mb-1">Note</h4>
              <p className="text-sm text-yellow-700">
                Language translation is currently in development. 
                Some parts of the application may still appear in English.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
