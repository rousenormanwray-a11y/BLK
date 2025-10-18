import React from 'react';
import { PoolIcons } from '../icons/PoolIcons';
import { useResponsive } from '../../contexts/ResponsiveContext';
import { ResponsiveLayout, ResponsiveText } from '../common/ResponsiveLayout';
import { PageTransition } from '../ui';
import { motion } from 'framer-motion';
import { Circle, Crown, Cursor, Lightning, Star, Target, Trophy, Users } from 'phosphor-react';;

const LandingPage: React.FC = () => {
  const { isMobile, isTablet } = useResponsive();
  
  return (
    <PageTransition>
      <div className="min-h-screen bg-gradient-to-br from-oneshot-bg via-oneshot-card to-oneshot-bg text-oneshot-text flex items-center justify-center relative overflow-hidden">
        {/* Enhanced Background Pattern */}
        <motion.div 
          className="absolute inset-0 opacity-10"
          initial={{ opacity: 0 }}
          animate={{ opacity: 0.1 }}
          transition={{ duration: 2 }}
        >
          <div className="absolute top-20 left-10 w-32 h-32 bg-oneshot-primary rounded-full blur-3xl animate-float"></div>
          <div className="absolute bottom-20 right-10 w-40 h-40 bg-oneshot-accent rounded-full blur-3xl animate-float"></div>
          <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-60 h-60 bg-oneshot-primary rounded-full blur-3xl animate-float"></div>
          <div className="absolute top-1/4 right-1/4 w-24 h-24 bg-oneshot-gold rounded-full blur-2xl animate-pulse-glow"></div>
        </motion.div>

      <ResponsiveLayout 
        maxWidth={isMobile ? 'full' : isTablet ? 'lg' : 'xl'}
        padding={isMobile ? 'sm' : 'md'}
        className="text-center relative z-10 animate-slide-up"
      >
        {/* Enhanced Logo Section */}
        <motion.div 
          className="mb-8"
          initial={{ opacity: 0, y: -30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
        >
          <motion.div 
            className={`inline-flex items-center justify-center gradient-primary rounded-full mb-6 shadow-glow hover-lift ${
              isMobile ? 'w-20 h-20' : isTablet ? 'w-24 h-24' : 'w-28 h-28'
            }`}
            initial={{ scale: 0.8 }}
            animate={{ scale: 1 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            whileHover={{ scale: 1.05 }}
          >
            <Circle className={`text-oneshot-bg ${
              isMobile ? 'w-10 h-10' : isTablet ? 'w-12 h-12' : 'w-14 h-14'
            }`} />
          </motion.div>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.4 }}
          >
            <ResponsiveText 
              size={{ mobile: '4xl', tablet: '5xl', desktop: '7xl' }}
              weight="bold"
              className="font-headline text-gradient mb-3"
            >
              ONESHOT
            </ResponsiveText>
          </motion.div>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.6 }}
          >
            <ResponsiveText 
              size={{ mobile: 'lg', tablet: 'xl', desktop: '2xl' }}
              className="font-display text-oneshot-accent mb-4"
            >
              One Shot. One King.
            </ResponsiveText>
          </motion.div>
          <motion.div 
            className="flex items-center justify-center space-x-2 text-oneshot-text-muted"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.8 }}
          >
            <Crown className="w-5 h-5 text-oneshot-gold" />
            <ResponsiveText 
              size={{ mobile: 'xs', tablet: 'sm', desktop: 'sm' }}
              className="font-body"
            >
              The Ultimate Pool Experience
            </ResponsiveText>
          </motion.div>
        </motion.div>

        {/* Enhanced Hero Text */}
        <motion.div 
          className="mb-12"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 1.0 }}
        >
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 1.2 }}
          >
            <ResponsiveText 
              size={{ mobile: 'xl', tablet: '2xl', desktop: '2xl' }}
              className="font-display mb-4 text-gradient"
            >
              Rack Up. Show Up. Be King.
            </ResponsiveText>
          </motion.div>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 1.4 }}
          >
            <ResponsiveText 
              size={{ mobile: 'base', tablet: 'lg', desktop: 'lg' }}
              className="mb-4 text-oneshot-text-muted font-body"
            >
              No be by mouth – show your skills!
            </ResponsiveText>
          </motion.div>
          <motion.div 
            className="flex items-center justify-center space-x-3 text-oneshot-text-muted"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 1.6 }}
          >
            <Star className="w-5 h-5 text-oneshot-gold" />
            <ResponsiveText 
              size={{ mobile: 'xs', tablet: 'sm', desktop: 'sm' }}
              className="font-body"
            >
              The Ultimate Pool Experience
            </ResponsiveText>
            <Star className="w-5 h-5 text-oneshot-gold" />
          </motion.div>
        </motion.div>

        {/* Enhanced Action Buttons */}
        <motion.div 
          className={`space-y-4 mb-8 ${isMobile ? 'px-4' : ''}`}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 1.8 }}
        >
          <motion.a 
            href="/auth/login" 
            className={`group block gradient-primary text-oneshot-bg rounded-2xl font-display shadow-glow hover-lift hover-glow transition-all duration-300 ${
              isMobile ? 'px-6 py-4 text-base' : 'px-8 py-5 text-lg'
            }`}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            <div className="flex items-center justify-center space-x-3">
              <Cursor className="w-6 h-6" />
              <span>Enter the Game</span>
              <Lightning className="w-5 h-5 opacity-70" />
            </div>
          </motion.a>
          
          <motion.a 
            href="/auth/signup" 
            className={`group block glass border-2 border-oneshot-primary/30 text-oneshot-primary rounded-2xl font-display hover:bg-oneshot-primary hover:text-oneshot-bg hover:border-oneshot-primary hover-lift transition-all duration-300 ${
              isMobile ? 'px-6 py-4 text-base' : 'px-8 py-5 text-lg'
            }`}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            <div className="flex items-center justify-center space-x-3">
              <Trophy className="w-6 h-6" />
              <span>Sign Up & Rack Up</span>
              <Crown className="w-5 h-5 opacity-70" />
            </div>
          </motion.a>
        </motion.div>

        {/* Enhanced Features Preview */}
        <motion.div 
          className={`grid gap-4 mb-8 ${
            isMobile ? 'grid-cols-3' : isTablet ? 'grid-cols-3' : 'grid-cols-3'
          }`}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 2.0 }}
        >
          <motion.div 
            className="text-center group hover-lift"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.4, delay: 2.2 }}
            whileHover={{ scale: 1.05 }}
          >
            <div className={`gradient-primary rounded-xl flex items-center justify-center mx-auto mb-3 shadow-glow group-hover:shadow-glow-accent transition-all duration-300 ${
              isMobile ? 'w-12 h-12' : 'w-14 h-14'
            }`}>
              <Trophy className={`text-oneshot-bg ${
                isMobile ? 'w-6 h-6' : 'w-7 h-7'
              }`} />
            </div>
            <ResponsiveText 
              size={{ mobile: 'xs', tablet: 'sm', desktop: 'sm' }}
              className="font-body text-oneshot-text-muted group-hover:text-oneshot-primary transition-colors"
            >
              Tournaments
            </ResponsiveText>
          </motion.div>
          <motion.div 
            className="text-center group hover-lift"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.4, delay: 2.4 }}
            whileHover={{ scale: 1.05 }}
          >
            <div className={`gradient-accent rounded-xl flex items-center justify-center mx-auto mb-3 shadow-glow-accent group-hover:shadow-glow transition-all duration-300 ${
              isMobile ? 'w-12 h-12' : 'w-14 h-14'
            }`}>
              <Users className={`text-oneshot-bg ${
                isMobile ? 'w-6 h-6' : 'w-7 h-7'
              }`} />
            </div>
            <ResponsiveText 
              size={{ mobile: 'xs', tablet: 'sm', desktop: 'sm' }}
              className="font-body text-oneshot-text-muted group-hover:text-oneshot-accent transition-colors"
            >
              Crews
            </ResponsiveText>
          </motion.div>
          <motion.div 
            className="text-center group hover-lift"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.4, delay: 2.6 }}
            whileHover={{ scale: 1.05 }}
          >
            <div className={`gradient-gold rounded-xl flex items-center justify-center mx-auto mb-3 shadow-glow-gold group-hover:shadow-glow transition-all duration-300 ${
              isMobile ? 'w-12 h-12' : 'w-14 h-14'
            }`}>
              <Target className={`text-oneshot-bg ${
                isMobile ? 'w-6 h-6' : 'w-7 h-7'
              }`} />
            </div>
            <ResponsiveText 
              size={{ mobile: 'xs', tablet: 'sm', desktop: 'sm' }}
              className="font-body text-oneshot-text-muted group-hover:text-oneshot-gold transition-colors"
            >
              Challenges
            </ResponsiveText>
          </motion.div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 2.8 }}
        >
          <ResponsiveText 
            size={{ mobile: 'xs', tablet: 'sm', desktop: 'sm' }}
            className="text-oneshot-text-muted font-body"
          >
            Start now on ONESHOT Web, join the streets.
          </ResponsiveText>
        </motion.div>
      </ResponsiveLayout>
    </div>
    </PageTransition>
  );
};

export default LandingPage;