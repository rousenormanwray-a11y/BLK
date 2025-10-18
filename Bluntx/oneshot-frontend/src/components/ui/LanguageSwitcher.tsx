import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Globe, Check } from 'phosphor-react';
import { useTranslation } from '../../contexts/TranslationContext';

interface Language {
  code: string;
  name: string;
  flag: string;
}

const languages: Language[] = [
  { code: 'en', name: 'English', flag: '🇺🇸' },
  { code: 'igbo', name: 'Igbo', flag: '🇳🇬' },
  { code: 'hausa', name: 'Hausa', flag: '🇳🇬' },
  { code: 'yoruba', name: 'Yoruba', flag: '🇳🇬' },
  // Add more languages as needed
  // { code: 'es', name: 'Español', flag: '🇪🇸' },
  // { code: 'fr', name: 'Français', flag: '🇫🇷' },
];

interface LanguageSwitcherProps {
  className?: string;
  variant?: 'dropdown' | 'inline' | 'minimal';
  showFlag?: boolean;
  showName?: boolean;
}

const LanguageSwitcher: React.FC<LanguageSwitcherProps> = ({
  className = '',
  variant = 'dropdown',
  showFlag = true,
  showName = true
}) => {
  const { language, setLanguage } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);

  const currentLanguage = languages.find(lang => lang.code === language) || languages[0];

  const handleLanguageChange = (langCode: string) => {
    setLanguage(langCode);
    setIsOpen(false);
  };

  if (variant === 'minimal') {
    return (
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`flex items-center space-x-2 p-2 rounded-lg hover:bg-oneshot-primary/10 transition-colors duration-200 ${className}`}
        aria-label="Change language"
      >
        <Globe className="w-4 h-4 text-oneshot-text-muted" />
        {showFlag && <span className="text-sm">{currentLanguage.flag}</span>}
        {showName && <span className="text-sm font-medium">{currentLanguage.code.toUpperCase()}</span>}
      </button>
    );
  }

  if (variant === 'inline') {
    return (
      <div className={`flex items-center space-x-2 ${className}`}>
        {languages.map((lang) => (
          <button
            key={lang.code}
            onClick={() => handleLanguageChange(lang.code)}
            className={`flex items-center space-x-2 px-3 py-2 rounded-lg transition-all duration-200 ${
              language === lang.code
                ? 'bg-oneshot-primary/20 text-oneshot-primary'
                : 'hover:bg-oneshot-primary/10 text-oneshot-text-muted'
            }`}
          >
            {showFlag && <span className="text-sm">{lang.flag}</span>}
            {showName && <span className="text-sm font-medium">{lang.name}</span>}
            {language === lang.code && <Check className="w-3 h-3" />}
          </button>
        ))}
      </div>
    );
  }

  // Default dropdown variant
  return (
    <div className={`relative ${className}`}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center space-x-2 px-3 py-2 rounded-lg bg-oneshot-card border border-oneshot-border-light hover:bg-oneshot-primary/10 transition-all duration-200"
        aria-label="Change language"
      >
        <Globe className="w-4 h-4 text-oneshot-text-muted" />
        {showFlag && <span className="text-sm">{currentLanguage.flag}</span>}
        {showName && <span className="text-sm font-medium">{currentLanguage.name}</span>}
      </button>

      <AnimatePresence>
        {isOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              className="fixed inset-0 z-10"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsOpen(false)}
            />
            
            {/* Dropdown */}
            <motion.div
              className="absolute top-full left-0 mt-2 w-48 bg-oneshot-card border border-oneshot-border-light rounded-lg shadow-lg z-20 overflow-hidden"
              initial={{ opacity: 0, y: -10, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.95 }}
              transition={{ duration: 0.2 }}
            >
              {languages.map((lang, index) => (
                <motion.button
                  key={lang.code}
                  onClick={() => handleLanguageChange(lang.code)}
                  className={`w-full flex items-center space-x-3 px-4 py-3 text-left hover:bg-oneshot-primary/10 transition-colors duration-200 ${
                    language === lang.code ? 'bg-oneshot-primary/20 text-oneshot-primary' : 'text-oneshot-text'
                  }`}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.05 }}
                  whileHover={{ x: 4 }}
                >
                  {showFlag && <span className="text-lg">{lang.flag}</span>}
                  <span className="flex-1 font-medium">{lang.name}</span>
                  {language === lang.code && (
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ delay: 0.1 }}
                    >
                      <Check className="w-4 h-4 text-oneshot-primary" />
                    </motion.div>
                  )}
                </motion.button>
              ))}
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
};

export default LanguageSwitcher;
