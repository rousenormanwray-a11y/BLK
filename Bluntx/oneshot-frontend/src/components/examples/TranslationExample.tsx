import React from 'react';
import { useTranslation } from '../../contexts/TranslationContext';
import LanguageSwitcher from '../ui/LanguageSwitcher';

const TranslationExample: React.FC = () => {
  const { t } = useTranslation();

  return (
    <div className="p-6 bg-oneshot-card rounded-lg">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-oneshot-primary">
          {t('global.app_name')}
        </h2>
        <LanguageSwitcher variant="dropdown" />
      </div>

      <div className="space-y-4">
        <div className="p-4 bg-oneshot-bg rounded-lg">
          <h3 className="text-lg font-semibold mb-2">{t('global.brand_slogan')}</h3>
          <p className="text-oneshot-text-muted">{t('global.welcome')}</p>
        </div>

        <div className="p-4 bg-oneshot-bg rounded-lg">
          <h3 className="text-lg font-semibold mb-2">{t('auth.onboarding_headline')}</h3>
          <p className="text-oneshot-text-muted">{t('auth.onboarding_sub')}</p>
        </div>

        <div className="p-4 bg-oneshot-bg rounded-lg">
          <h3 className="text-lg font-semibold mb-2">{t('home.dashboard_greet', { nickname: 'King' })}</h3>
          <p className="text-oneshot-text-muted">{t('home.feed_empty')}</p>
        </div>

        <div className="flex space-x-3">
          <button className="px-4 py-2 bg-oneshot-primary text-white rounded-lg hover:bg-oneshot-primary/90 transition-colors">
            {t('global.lets_go')}
          </button>
          <button className="px-4 py-2 bg-oneshot-card border border-oneshot-border-light text-oneshot-text rounded-lg hover:bg-oneshot-primary/10 transition-colors">
            {t('global.cancel')}
          </button>
        </div>

        <div className="p-4 bg-oneshot-bg rounded-lg">
          <h3 className="text-lg font-semibold mb-2">Translation Keys in Action:</h3>
          <div className="grid grid-cols-2 gap-2 text-sm">
            <div><strong>wallet.fund_wallet:</strong> {t('wallet.fund_wallet')}</div>
            <div><strong>challenge.challenge_title:</strong> {t('challenge.challenge_title')}</div>
            <div><strong>crew.crew_home:</strong> {t('crew.crew_home')}</div>
            <div><strong>tournament.tournament_list:</strong> {t('tournament.tournament_list')}</div>
            <div><strong>shotlab.practice_mode:</strong> {t('shotlab.practice_mode')}</div>
            <div><strong>feed.clips_feed:</strong> {t('feed.clips_feed')}</div>
            <div><strong>cta.join_now:</strong> {t('cta.join_now')}</div>
            <div><strong>marketing.main_headline:</strong> {t('marketing.main_headline')}</div>
          </div>
        </div>

        <div className="p-4 bg-oneshot-bg rounded-lg">
          <h3 className="text-lg font-semibold mb-2">Parameter Substitution:</h3>
          <div className="space-y-2 text-sm">
            <div><strong>With nickname:</strong> {t('home.dashboard_greet', { nickname: 'Tunde' })}</div>
            <div><strong>With time:</strong> {t('booking.slot_booked', { time: '8:00 PM' })}</div>
            <div><strong>With amount:</strong> {t('booking.upsell_pro_cue', { amount: '5,000' })}</div>
            <div><strong>With name:</strong> {t('challenge.challenge_received', { name: 'Ada' })}</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TranslationExample;
