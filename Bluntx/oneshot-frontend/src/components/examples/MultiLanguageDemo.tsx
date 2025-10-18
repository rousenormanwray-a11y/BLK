import React from 'react';
import { useTranslation } from '../../contexts/TranslationContext';
import LanguageSwitcher from '../ui/LanguageSwitcher';
import { GlassCard } from '../ui';

const MultiLanguageDemo: React.FC = () => {
  const { t, language } = useTranslation();

  const testTranslations = [
    { key: 'global.app_name', description: 'App Name' },
    { key: 'global.brand_slogan', description: 'Brand Slogan' },
    { key: 'global.welcome', description: 'Welcome Message' },
    { key: 'auth.onboarding_headline', description: 'Onboarding Headline' },
    { key: 'auth.otp_prompt', description: 'OTP Prompt' },
    { key: 'home.dashboard_greet', description: 'Dashboard Greeting', params: { nickname: 'King Tunde' } },
    { key: 'challenge.challenge_received', description: 'Challenge Received', params: { name: 'Ada' } },
    { key: 'wallet.payment_success', description: 'Payment Success' },
    { key: 'notifications.crew_invite', description: 'Crew Invite', params: { crew: 'Street Kings' } },
    { key: 'marketing.social_proof', description: 'Social Proof', params: { number: '12,000' } }
  ];

  const getLanguageInfo = (lang: string) => {
    switch (lang) {
      case 'en':
        return {
          name: 'English',
          flag: '🇺🇸',
          description: 'Standard English with Nigerian expressions',
          color: 'text-blue-500'
        };
      case 'igbo':
        return {
          name: 'Igbo',
          flag: '🇳🇬',
          description: 'Pure Igbo language with cultural context',
          color: 'text-green-500'
        };
      case 'hausa':
        return {
          name: 'Hausa',
          flag: '🇳🇬',
          description: 'Hausa language with authentic expressions',
          color: 'text-orange-500'
        };
      case 'yoruba':
        return {
          name: 'Yoruba',
          flag: '🇳🇬',
          description: 'Yoruba language with cultural expressions',
          color: 'text-purple-500'
        };
      default:
        return {
          name: 'Unknown',
          flag: '🌐',
          description: 'Unknown language',
          color: 'text-gray-500'
        };
    }
  };

  const currentLangInfo = getLanguageInfo(language);

  return (
    <div className="p-6 space-y-6 bg-oneshot-bg min-h-screen">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-oneshot-primary mb-4">
            Multi-Language Translation Demo
          </h1>
          <p className="text-oneshot-text-muted mb-6">
            Experience ONESHOT in English, Igbo, Hausa, and Yoruba languages
          </p>
          
          <div className="flex justify-center items-center space-x-4 mb-6">
            <LanguageSwitcher variant="dropdown" />
            <div className={`flex items-center space-x-2 px-4 py-2 rounded-lg bg-oneshot-card ${currentLangInfo.color}`}>
              <span className="text-2xl">{currentLangInfo.flag}</span>
              <div>
                <p className="font-semibold">{currentLangInfo.name}</p>
                <p className="text-xs text-oneshot-text-muted">{currentLangInfo.description}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Language Comparison */}
        <GlassCard className="p-6 mb-8">
          <h2 className="text-2xl font-bold text-oneshot-primary mb-6 text-center">
            Language Comparison
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {['en', 'igbo', 'hausa', 'yoruba'].map((lang) => {
              const langInfo = getLanguageInfo(lang);
              return (
                <div key={lang} className="text-center">
                  <div className={`text-3xl mb-2 ${langInfo.color}`}>
                    {langInfo.flag}
                  </div>
                  <h3 className={`font-bold text-lg mb-2 ${langInfo.color}`}>
                    {langInfo.name}
                  </h3>
                  <p className="text-sm text-oneshot-text-muted mb-4">
                    {langInfo.description}
                  </p>
                  <div className="space-y-2">
                    <p className="text-sm">
                      <strong>Welcome:</strong><br />
                      {lang === 'en' && "Welcome, King. Your table awaits."}
                      {lang === 'igbo' && "Nnukwu Odogwu, tebụl gị na-eche gị."}
                      {lang === 'hausa' && "Babban Odogwu, tebur ɗinka na jiran ka."}
                      {lang === 'yoruba' && "Odogwu nla, tabili rẹ n duro de ọ."}
                    </p>
                    <p className="text-sm">
                      <strong>Brand Slogan:</strong><br />
                      {lang === 'en' && "One Shot. One King."}
                      {lang === 'igbo' && "Otu Shot. Otu Odogwu."}
                      {lang === 'hausa' && "Shot ɗaya. Odogwu ɗaya."}
                      {lang === 'yoruba' && "Shot kan. Odogwu kan."}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </GlassCard>

        {/* Current Language Translations */}
        <GlassCard className="p-6">
          <h2 className="text-2xl font-bold text-oneshot-primary mb-6 text-center">
            Current Language: {currentLangInfo.name} {currentLangInfo.flag}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {testTranslations.map(({ key, description, params }) => (
              <div key={key} className="space-y-2">
                <h3 className="font-semibold text-oneshot-primary text-sm">
                  {description}
                </h3>
                <p className="text-oneshot-text text-sm font-mono bg-oneshot-card p-2 rounded">
                  {key}
                </p>
                <p className="text-oneshot-text">
                  {t(key, params)}
                </p>
              </div>
            ))}
          </div>
        </GlassCard>

        {/* Language Features */}
        <GlassCard className="p-6 mt-8">
          <h2 className="text-xl font-bold text-oneshot-primary mb-4">
            Language Features
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div>
              <h3 className="font-semibold text-blue-500 mb-2">🇺🇸 English</h3>
              <ul className="text-sm text-oneshot-text space-y-1">
                <li>• Standard English</li>
                <li>• Nigerian expressions</li>
                <li>• Gaming terminology</li>
                <li>• Street culture context</li>
              </ul>
            </div>
            <div>
              <h3 className="font-semibold text-green-500 mb-2">🇳🇬 Igbo</h3>
              <ul className="text-sm text-oneshot-text space-y-1">
                <li>• Pure Igbo language</li>
                <li>• Cultural expressions</li>
                <li>• "Odogwu" (Champion)</li>
                <li>• Traditional context</li>
              </ul>
            </div>
            <div>
              <h3 className="font-semibold text-orange-500 mb-2">🇳🇬 Hausa</h3>
              <ul className="text-sm text-oneshot-text space-y-1">
                <li>• Hausa language</li>
                <li>• Northern Nigerian</li>
                <li>• "Odogwu" (Champion)</li>
                <li>• Cultural authenticity</li>
              </ul>
            </div>
            <div>
              <h3 className="font-semibold text-purple-500 mb-2">🇳🇬 Yoruba</h3>
              <ul className="text-sm text-oneshot-text space-y-1">
                <li>• Yoruba language</li>
                <li>• Western Nigerian</li>
                <li>• "Odogwu" (Champion)</li>
                <li>• Cultural richness</li>
              </ul>
            </div>
          </div>
        </GlassCard>
      </div>
    </div>
  );
};

export default MultiLanguageDemo;
