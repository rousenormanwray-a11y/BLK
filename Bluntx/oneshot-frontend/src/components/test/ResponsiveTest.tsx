import React from 'react';
import { useResponsive } from '../../contexts/ResponsiveContext';

const ResponsiveTest: React.FC = () => {
  const { isMobile, isTablet, isDesktop, viewportSize } = useResponsive();

  return (
    <div className="min-h-screen bg-oneshot-bg text-oneshot-text">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="mb-8">
          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold mb-4">📱 Responsive Design Test</h1>
          <p className="text-oneshot-text-muted text-sm sm:text-base lg:text-lg">
            This page tests the responsive design across different screen sizes
          </p>
        </div>

        {/* Device Info */}
        <div className="bg-oneshot-card rounded-lg p-6 mb-8">
          <h2 className="text-xl font-bold mb-4">Device Information</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="text-center p-4 bg-oneshot-bg rounded-lg">
              <div className="text-2xl mb-2">📱</div>
              <div className="font-bold">Mobile</div>
              <div className={`text-sm ${isMobile ? 'text-oneshot-primary' : 'text-oneshot-text-muted'}`}>
                {isMobile ? 'Active' : 'Inactive'}
              </div>
            </div>
            <div className="text-center p-4 bg-oneshot-bg rounded-lg">
              <div className="text-2xl mb-2">📱</div>
              <div className="font-bold">Tablet</div>
              <div className={`text-sm ${isTablet ? 'text-oneshot-primary' : 'text-oneshot-text-muted'}`}>
                {isTablet ? 'Active' : 'Inactive'}
              </div>
            </div>
            <div className="text-center p-4 bg-oneshot-bg rounded-lg">
              <div className="text-2xl mb-2">💻</div>
              <div className="font-bold">Desktop</div>
              <div className={`text-sm ${isDesktop ? 'text-oneshot-primary' : 'text-oneshot-text-muted'}`}>
                {isDesktop ? 'Active' : 'Inactive'}
              </div>
            </div>
            <div className="text-center p-4 bg-oneshot-bg rounded-lg">
              <div className="text-2xl mb-2">📏</div>
              <div className="font-bold">Viewport</div>
              <div className="text-sm text-oneshot-text-muted">
                {viewportSize.width} × {viewportSize.height}
              </div>
            </div>
          </div>
        </div>

        {/* Responsive Grid Test */}
        <div className="bg-oneshot-card rounded-lg p-6 mb-8">
          <h2 className="text-xl font-bold mb-4">Responsive Grid Test</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {Array.from({ length: 8 }, (_, i) => (
              <div key={i} className="bg-oneshot-bg rounded-lg p-4 text-center">
                <div className="text-2xl mb-2">🎯</div>
                <div className="font-bold">Card {i + 1}</div>
                <div className="text-sm text-oneshot-text-muted">
                  Responsive grid item
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Responsive Text Test */}
        <div className="bg-oneshot-card rounded-lg p-6 mb-8">
          <h2 className="text-xl font-bold mb-4">Responsive Text Test</h2>
          <div className="space-y-4">
            <div>
              <h3 className="text-lg sm:text-xl lg:text-2xl font-bold mb-2">Heading 1</h3>
              <p className="text-sm sm:text-base lg:text-lg text-oneshot-text-muted">
                This text scales with screen size using responsive classes
              </p>
            </div>
            <div>
              <h3 className="text-base sm:text-lg lg:text-xl font-bold mb-2">Heading 2</h3>
              <p className="text-xs sm:text-sm lg:text-base text-oneshot-text-muted">
                Smaller text that also scales appropriately
              </p>
            </div>
          </div>
        </div>

        {/* Responsive Button Test */}
        <div className="bg-oneshot-card rounded-lg p-6 mb-8">
          <h2 className="text-xl font-bold mb-4">Responsive Button Test</h2>
          <div className="flex flex-col sm:flex-row gap-4">
            <button className="w-full sm:w-auto bg-oneshot-primary text-oneshot-bg px-4 sm:px-6 lg:px-8 py-2 sm:py-3 rounded-lg font-bold text-sm sm:text-base lg:text-lg hover:bg-green-400 transition-colors">
              Primary Button
            </button>
            <button className="w-full sm:w-auto bg-oneshot-accent text-oneshot-bg px-4 sm:px-6 lg:px-8 py-2 sm:py-3 rounded-lg font-bold text-sm sm:text-base lg:text-lg hover:bg-orange-400 transition-colors">
              Accent Button
            </button>
            <button className="w-full sm:w-auto bg-oneshot-card border border-oneshot-primary text-oneshot-primary px-4 sm:px-6 lg:px-8 py-2 sm:py-3 rounded-lg font-bold text-sm sm:text-base lg:text-lg hover:bg-oneshot-primary/10 transition-colors">
              Outline Button
            </button>
          </div>
        </div>

        {/* Responsive Card Test */}
        <div className="bg-oneshot-card rounded-lg p-6 mb-8">
          <h2 className="text-xl font-bold mb-4">Responsive Card Test</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.from({ length: 6 }, (_, i) => (
              <div key={i} className="bg-oneshot-bg rounded-lg p-4 sm:p-6">
                <div className="text-3xl mb-3">🏆</div>
                <h3 className="text-lg sm:text-xl font-bold mb-2">Card Title {i + 1}</h3>
                <p className="text-sm sm:text-base text-oneshot-text-muted mb-4">
                  This is a responsive card that adapts to different screen sizes with appropriate padding and text sizes.
                </p>
                <button className="w-full bg-oneshot-primary text-oneshot-bg py-2 sm:py-3 rounded-lg font-bold text-sm sm:text-base hover:bg-green-400 transition-colors">
                  Action Button
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Responsive Form Test */}
        <div className="bg-oneshot-card rounded-lg p-6 mb-8">
          <h2 className="text-xl font-bold mb-4">Responsive Form Test</h2>
          <form className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-2">First Name</label>
                <input 
                  type="text" 
                  className="w-full bg-oneshot-bg border border-oneshot-text-muted/20 rounded-lg px-3 sm:px-4 py-2 sm:py-3 text-oneshot-text focus:border-oneshot-primary focus:outline-none"
                  placeholder="Enter first name"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Last Name</label>
                <input 
                  type="text" 
                  className="w-full bg-oneshot-bg border border-oneshot-text-muted/20 rounded-lg px-3 sm:px-4 py-2 sm:py-3 text-oneshot-text focus:border-oneshot-primary focus:outline-none"
                  placeholder="Enter last name"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Email</label>
              <input 
                type="email" 
                className="w-full bg-oneshot-bg border border-oneshot-text-muted/20 rounded-lg px-3 sm:px-4 py-2 sm:py-3 text-oneshot-text focus:border-oneshot-primary focus:outline-none"
                placeholder="Enter email address"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Message</label>
              <textarea 
                rows={3}
                className="w-full bg-oneshot-bg border border-oneshot-text-muted/20 rounded-lg px-3 sm:px-4 py-2 sm:py-3 text-oneshot-text focus:border-oneshot-primary focus:outline-none resize-none"
                placeholder="Enter your message"
              />
            </div>
            <button 
              type="submit"
              className="w-full sm:w-auto bg-oneshot-primary text-oneshot-bg px-6 sm:px-8 py-3 sm:py-4 rounded-lg font-bold text-sm sm:text-base hover:bg-green-400 transition-colors"
            >
              Submit Form
            </button>
          </form>
        </div>

        {/* Responsive Navigation Test */}
        <div className="bg-oneshot-card rounded-lg p-6">
          <h2 className="text-xl font-bold mb-4">Responsive Navigation Test</h2>
          <div className="flex flex-col sm:flex-row gap-2 sm:gap-4">
            <button className="flex-1 sm:flex-none bg-oneshot-primary text-oneshot-bg px-4 py-2 rounded-lg font-bold text-sm sm:text-base hover:bg-green-400 transition-colors">
              Home
            </button>
            <button className="flex-1 sm:flex-none bg-oneshot-card border border-oneshot-text-muted/20 text-oneshot-text px-4 py-2 rounded-lg font-bold text-sm sm:text-base hover:bg-oneshot-primary/10 transition-colors">
              About
            </button>
            <button className="flex-1 sm:flex-none bg-oneshot-card border border-oneshot-text-muted/20 text-oneshot-text px-4 py-2 rounded-lg font-bold text-sm sm:text-base hover:bg-oneshot-primary/10 transition-colors">
              Services
            </button>
            <button className="flex-1 sm:flex-none bg-oneshot-card border border-oneshot-text-muted/20 text-oneshot-text px-4 py-2 rounded-lg font-bold text-sm sm:text-base hover:bg-oneshot-primary/10 transition-colors">
              Contact
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ResponsiveTest;
