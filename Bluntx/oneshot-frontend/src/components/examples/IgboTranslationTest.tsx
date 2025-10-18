import React from 'react';
import { useTranslation } from '../../contexts/TranslationContext';
import LanguageSwitcher from '../ui/LanguageSwitcher';
import { GlassCard } from '../ui';

const IgboTranslationTest: React.FC = () => {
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

  return (
    <div className="p-6 space-y-6 bg-oneshot-bg min-h-screen">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-oneshot-primary mb-4">
            Igbo Translation Test
          </h1>
          <p className="text-oneshot-text-muted mb-4">
            Test the Igbo and Hausa translations with authentic Nigerian languages
          </p>
          <LanguageSwitcher variant="dropdown" />
          <p className="text-sm text-oneshot-text-muted mt-2">
            Current Language: <span className="font-semibold text-oneshot-primary">{language.toUpperCase()}</span>
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {testTranslations.map(({ key, description, params }) => (
            <GlassCard key={key} className="p-4">
              <div className="space-y-2">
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
            </GlassCard>
          ))}
        </div>

        <GlassCard className="p-6 mt-8">
          <h2 className="text-xl font-bold text-oneshot-primary mb-4">
            Language Features
          </h2>
          <div className="space-y-3 text-oneshot-text">
            <p>
              <strong>English:</strong> Standard English with some Nigerian expressions
            </p>
            <p>
              <strong>Igbo:</strong> Pure Igbo language with authentic Nigerian expressions and cultural context
            </p>
            <p>
              <strong>Hausa:</strong> Hausa language with authentic Nigerian expressions and cultural context
            </p>
            <p>
              <strong>Key Features:</strong>
            </p>
            <ul className="list-disc list-inside space-y-1 ml-4">
              <li>Parameter substitution with {`{nickname}`}, {`{name}`}, etc.</li>
              <li>Fallback to English if translation missing</li>
              <li>Real-time language switching</li>
              <li>Nigerian cultural context and expressions</li>
            </ul>
          </div>
        </GlassCard>
      </div>
    </div>
  );
};

export default IgboTranslationTest;
