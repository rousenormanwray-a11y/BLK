import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Tag, ArrowClockwise, Warning, CheckCircle, ArrowUp, ArrowRight, ArrowDown, Info, Clock, Plus, XCircle, Shield, GitBranch } from 'phosphor-react';
import { GlassCard, AnimatedButton } from './index';

interface VersionInfo {
  major: number;
  minor: number;
  patch: number;
  build?: number;
  prerelease?: string;
  metadata?: string;
}

interface ChangelogEntry {
  id: string;
  version: VersionInfo;
  date: string;
  type: 'major' | 'minor' | 'patch' | 'prerelease';
  changes: {
    added: string[];
    changed: string[];
    deprecated: string[];
    removed: string[];
    fixed: string[];
    security: string[];
  };
  breakingChanges?: string[];
  migrationGuide?: string;
  contributors: string[];
  notes?: string;
}

interface CompatibilityInfo {
  version: VersionInfo;
  compatibleVersions: VersionInfo[];
  breakingChanges: string[];
  migrationRequired: boolean;
  estimatedMigrationTime: string;
  tools: string[];
}

interface VersionContextType {
  currentVersion: VersionInfo;
  latestVersion: VersionInfo;
  availableVersions: VersionInfo[];
  changelog: ChangelogEntry[];
  compatibility: CompatibilityInfo[];
  checkForUpdates: () => Promise<boolean>;
  updateToVersion: (version: VersionInfo) => Promise<boolean>;
  rollbackToVersion: (version: VersionInfo) => Promise<boolean>;
  getVersionInfo: (version: VersionInfo) => ChangelogEntry | null;
  getCompatibilityInfo: (version: VersionInfo) => CompatibilityInfo | null;
  compareVersions: (v1: VersionInfo, v2: VersionInfo) => number;
  isUpdateAvailable: boolean;
  isCompatible: (version: VersionInfo) => boolean;
}

const versionInfo: VersionInfo = {
  major: 2,
  minor: 4,
  patch: 0,
  build: 1,
  prerelease: undefined,
  metadata: 'premium-ui'
};

const changelogData: ChangelogEntry[] = [
  {
    id: 'v2.4.0',
    version: { major: 2, minor: 4, patch: 0, build: 1 },
    date: '2025-02-15',
    type: 'minor',
    changes: {
      added: [
        'Premium icon system with Nigerian cultural elements',
        'Comprehensive theme switching support',
        'Advanced confetti celebration system',
        'Performance monitoring and analytics',
        'Feedback system for user suggestions',
        'Roadmap planning and tracking',
        'CI/CD pipeline with automated testing',
        'Accessibility compliance testing',
        'Bundle optimization and lazy loading',
        'Comprehensive documentation system'
      ],
      changed: [
        'Updated all icons to use premium variants',
        'Enhanced glassmorphism effects',
        'Improved animation performance',
        'Updated color palette for better contrast',
        'Refined typography and spacing'
      ],
      deprecated: [
        'Legacy icon components (to be removed in v3.0.0)',
        'Old theme system (migrate to new theme provider)',
        'Basic animation presets (use premium animations)'
      ],
      removed: [],
      fixed: [
        'Icon rendering issues on mobile devices',
        'Theme switching performance problems',
        'Accessibility compliance issues',
        'Bundle size optimization',
        'Memory leaks in animation components'
      ],
      security: [
        'Updated dependencies to latest secure versions',
        'Added input validation for theme imports',
        'Enhanced CSP headers for icon assets'
      ]
    },
    breakingChanges: [
      'Icon component props have changed - update imports',
      'Theme context API has been updated',
      'Animation presets have new naming convention'
    ],
    migrationGuide: 'See migration guide in documentation for detailed steps.',
    contributors: ['AI Assistant', 'Development Team'],
    notes: 'This is a major milestone release with comprehensive premium UI enhancements.'
  },
  {
    id: 'v2.3.0',
    version: { major: 2, minor: 3, patch: 0, build: 0 },
    date: '2025-01-20',
    type: 'minor',
    changes: {
      added: [
        'Basic theme switching',
        'Icon optimization',
        'Performance improvements'
      ],
      changed: [
        'Updated icon library',
        'Improved component structure'
      ],
      deprecated: [],
      removed: [],
      fixed: [
        'Minor bug fixes',
        'Performance optimizations'
      ],
      security: []
    },
    breakingChanges: [],
    migrationGuide: 'No migration required.',
    contributors: ['Development Team'],
    notes: 'Stable release with basic improvements.'
  },
  {
    id: 'v2.2.1',
    version: { major: 2, minor: 2, patch: 1, build: 0 },
    date: '2025-01-10',
    type: 'patch',
    changes: {
      added: [],
      changed: [],
      deprecated: [],
      removed: [],
      fixed: [
        'Critical bug fixes',
        'Security patches'
      ],
      security: [
        'Fixed XSS vulnerability in icon rendering',
        'Updated vulnerable dependencies'
      ]
    },
    breakingChanges: [],
    migrationGuide: 'No migration required.',
    contributors: ['Security Team'],
    notes: 'Critical security update.'
  }
];

const compatibilityData: CompatibilityInfo[] = [
  {
    version: { major: 2, minor: 4, patch: 0 },
    compatibleVersions: [
      { major: 2, minor: 3, patch: 0 },
      { major: 2, minor: 2, patch: 1 },
      { major: 2, minor: 2, patch: 0 }
    ],
    breakingChanges: [
      'Icon component API changes',
      'Theme context updates',
      'Animation preset renames'
    ],
    migrationRequired: true,
    estimatedMigrationTime: '2-4 hours',
    tools: ['Migration script', 'Manual updates', 'Automated testing']
  },
  {
    version: { major: 2, minor: 3, patch: 0 },
    compatibleVersions: [
      { major: 2, minor: 2, patch: 1 },
      { major: 2, minor: 2, patch: 0 },
      { major: 2, minor: 1, patch: 0 }
    ],
    breakingChanges: [],
    migrationRequired: false,
    estimatedMigrationTime: '30 minutes',
    tools: ['Automated migration', 'Manual updates']
  }
];

const VersionContext = createContext<VersionContextType | undefined>(undefined);

export const VersionProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentVersion, setCurrentVersion] = useState<VersionInfo>(versionInfo);
  const [latestVersion, setLatestVersion] = useState<VersionInfo>(versionInfo);
  const [availableVersions] = useState<VersionInfo[]>(
    changelogData.map(entry => entry.version)
  );
  const [changelog] = useState<ChangelogEntry[]>(changelogData);
  const [compatibility] = useState<CompatibilityInfo[]>(compatibilityData);
  const [isUpdateAvailable, setIsUpdateAvailable] = useState(false);

  const compareVersions = useCallback((v1: VersionInfo, v2: VersionInfo): number => {
    if (v1.major !== v2.major) return v1.major - v2.major;
    if (v1.minor !== v2.minor) return v1.minor - v2.minor;
    if (v1.patch !== v2.patch) return v1.patch - v2.patch;
    if (v1.build !== v2.build) return (v1.build || 0) - (v2.build || 0);
    return 0;
  }, []);

  const checkForUpdates = useCallback(async (): Promise<boolean> => {
    try {
      // Simulate API call to check for updates
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // In a real app, this would fetch from your version API
      const hasUpdate = compareVersions(currentVersion, latestVersion) < 0;
      setIsUpdateAvailable(hasUpdate);
      return hasUpdate;
    } catch (error) {
      console.error('Failed to check for updates:', error);
      return false;
    }
  }, [currentVersion, latestVersion, compareVersions]);

  const updateToVersion = useCallback(async (version: VersionInfo): Promise<boolean> => {
    try {
      // Simulate update process
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      setCurrentVersion(version);
      setIsUpdateAvailable(false);
      
      // In a real app, this would trigger the actual update
      console.log(`Updated to version ${version.major}.${version.minor}.${version.patch}`);
      return true;
    } catch (error) {
      console.error('Failed to update:', error);
      return false;
    }
  }, []);

  const rollbackToVersion = useCallback(async (version: VersionInfo): Promise<boolean> => {
    try {
      // Simulate rollback process
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      setCurrentVersion(version);
      setIsUpdateAvailable(false);
      
      console.log(`Rolled back to version ${version.major}.${version.minor}.${version.patch}`);
      return true;
    } catch (error) {
      console.error('Failed to rollback:', error);
      return false;
    }
  }, []);

  const getVersionInfo = useCallback((version: VersionInfo): ChangelogEntry | null => {
    return changelog.find(entry => 
      entry.version.major === version.major &&
      entry.version.minor === version.minor &&
      entry.version.patch === version.patch
    ) || null;
  }, [changelog]);

  const getCompatibilityInfo = useCallback((version: VersionInfo): CompatibilityInfo | null => {
    return compatibility.find(info => 
      info.version.major === version.major &&
      info.version.minor === version.minor &&
      info.version.patch === version.patch
    ) || null;
  }, [compatibility]);

  const isCompatible = useCallback((version: VersionInfo): boolean => {
    const compatInfo = getCompatibilityInfo(currentVersion);
    if (!compatInfo) return false;
    
    return compatInfo.compatibleVersions.some(compatVersion =>
      compatVersion.major === version.major &&
      compatVersion.minor === version.minor &&
      compatVersion.patch === version.patch
    );
  }, [currentVersion, getCompatibilityInfo]);

  return (
    <VersionContext.Provider value={{
      currentVersion,
      latestVersion,
      availableVersions,
      changelog,
      compatibility,
      checkForUpdates,
      updateToVersion,
      rollbackToVersion,
      getVersionInfo,
      getCompatibilityInfo,
      compareVersions,
      isUpdateAvailable,
      isCompatible
    }}>
      {children}
    </VersionContext.Provider>
  );
};

export const useVersioning = () => {
  const context = useContext(VersionContext);
  if (!context) {
    throw new Error('useVersioning must be used within a VersionProvider');
  }
  return context;
};

// Version Display Component
export const VersionDisplay: React.FC = () => {
  const { currentVersion, latestVersion, isUpdateAvailable, checkForUpdates } = useVersioning();

  const formatVersion = (version: VersionInfo) => {
    let versionString = `${version.major}.${version.minor}.${version.patch}`;
    if (version.build) versionString += `.${version.build}`;
    if (version.prerelease) versionString += `-${version.prerelease}`;
    if (version.metadata) versionString += `+${version.metadata}`;
    return versionString;
  };

  return (
    <GlassCard className="p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-bold font-display flex items-center gap-2">
          <Tag size={24} className="text-oneshot-primary" />
          Version Information
        </h3>
        <AnimatedButton
          variant="secondary"
          onClick={checkForUpdates}
          className="flex items-center gap-2"
        >
          <ArrowClockwise size={16} />
          Check Updates
        </AnimatedButton>
      </div>

      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <span className="text-oneshot-text-muted">Current Version:</span>
          <span className="font-mono text-oneshot-text">{formatVersion(currentVersion)}</span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-oneshot-text-muted">Latest Version:</span>
          <span className="font-mono text-oneshot-text">{formatVersion(latestVersion)}</span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-oneshot-text-muted">Update Available:</span>
          <span className={`flex items-center gap-1 ${
            isUpdateAvailable ? 'text-oneshot-warning' : 'text-oneshot-success'
          }`}>
            {isUpdateAvailable ? (
              <>
                <Warning size={16} />
                Yes
              </>
            ) : (
              <>
                <CheckCircle size={16} />
                No
              </>
            )}
          </span>
        </div>
      </div>
    </GlassCard>
  );
};

// Changelog Component
export const ChangelogDisplay: React.FC = () => {
  const { changelog, getVersionInfo } = useVersioning();

  const getChangeTypeIcon = (type: string) => {
    switch (type) {
      case 'major': return <ArrowUp size={16} className="text-red-400" />;
      case 'minor': return <ArrowRight size={16} className="text-blue-400" />;
      case 'patch': return <ArrowDown size={16} className="text-green-400" />;
      case 'prerelease': return <Warning size={16} className="text-yellow-400" />;
      default: return <Info size={16} className="text-gray-400" />;
    }
  };

  const getChangeTypeColor = (type: string) => {
    switch (type) {
      case 'major': return 'border-red-400/30 bg-red-400/10';
      case 'minor': return 'border-blue-400/30 bg-blue-400/10';
      case 'patch': return 'border-green-400/30 bg-green-400/10';
      case 'prerelease': return 'border-yellow-400/30 bg-yellow-400/10';
      default: return 'border-gray-400/30 bg-gray-400/10';
    }
  };

  return (
    <GlassCard className="p-6">
      <h3 className="text-lg font-bold mb-4 font-display flex items-center gap-2">
        <Clock size={24} className="text-oneshot-accent" />
        Changelog
      </h3>
      <div className="space-y-4">
        {changelog.map((entry) => (
          <motion.div
            key={entry.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className={`p-4 rounded-lg border ${getChangeTypeColor(entry.type)}`}
          >
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                {getChangeTypeIcon(entry.type)}
                <h4 className="font-bold text-oneshot-text">{entry.id}</h4>
                <span className="text-sm text-oneshot-text-muted">{entry.date}</span>
              </div>
              <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                entry.type === 'major' ? 'bg-red-400/20 text-red-400' :
                entry.type === 'minor' ? 'bg-blue-400/20 text-blue-400' :
                entry.type === 'patch' ? 'bg-green-400/20 text-green-400' :
                'bg-yellow-400/20 text-yellow-400'
              }`}>
                {entry.type}
              </span>
            </div>

            {entry.notes && (
              <p className="text-oneshot-text-muted mb-3 font-body">{entry.notes}</p>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {entry.changes.added.length > 0 && (
                <div>
                  <h5 className="font-medium text-green-400 mb-2 flex items-center gap-1">
                    <Plus size={16} />
                    Added
                  </h5>
                  <ul className="space-y-1 text-sm text-oneshot-text-muted">
                    {entry.changes.added.map((change, index) => (
                      <li key={index} className="flex items-start gap-2">
                        <span className="text-green-400 mt-1">•</span>
                        {change}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {entry.changes.changed.length > 0 && (
                <div>
                  <h5 className="font-medium text-blue-400 mb-2 flex items-center gap-1">
                    <ArrowClockwise size={16} />
                    Changed
                  </h5>
                  <ul className="space-y-1 text-sm text-oneshot-text-muted">
                    {entry.changes.changed.map((change, index) => (
                      <li key={index} className="flex items-start gap-2">
                        <span className="text-blue-400 mt-1">•</span>
                        {change}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {entry.changes.fixed.length > 0 && (
                <div>
                  <h5 className="font-medium text-green-400 mb-2 flex items-center gap-1">
                    <CheckCircle size={16} />
                    Fixed
                  </h5>
                  <ul className="space-y-1 text-sm text-oneshot-text-muted">
                    {entry.changes.fixed.map((change, index) => (
                      <li key={index} className="flex items-start gap-2">
                        <span className="text-green-400 mt-1">•</span>
                        {change}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {entry.changes.deprecated.length > 0 && (
                <div>
                  <h5 className="font-medium text-yellow-400 mb-2 flex items-center gap-1">
                    <Warning size={16} />
                    Deprecated
                  </h5>
                  <ul className="space-y-1 text-sm text-oneshot-text-muted">
                    {entry.changes.deprecated.map((change, index) => (
                      <li key={index} className="flex items-start gap-2">
                        <span className="text-yellow-400 mt-1">•</span>
                        {change}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            {entry.breakingChanges && entry.breakingChanges.length > 0 && (
              <div className="mt-4 p-3 bg-red-400/10 border border-red-400/30 rounded-lg">
                <h5 className="font-medium text-red-400 mb-2 flex items-center gap-1">
                  <XCircle size={16} />
                  Breaking Changes
                </h5>
                <ul className="space-y-1 text-sm text-oneshot-text-muted">
                  {entry.breakingChanges.map((change, index) => (
                    <li key={index} className="flex items-start gap-2">
                      <span className="text-red-400 mt-1">•</span>
                      {change}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="mt-4 pt-3 border-t border-oneshot-border-light">
              <div className="flex items-center justify-between text-sm text-oneshot-text-muted">
                <span>Contributors: {entry.contributors.join(', ')}</span>
                {entry.migrationGuide && (
                  <span className="text-oneshot-primary">Migration guide available</span>
                )}
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </GlassCard>
  );
};

// Compatibility Checker Component
export const CompatibilityChecker: React.FC = () => {
  const { compatibility, currentVersion, isCompatible } = useVersioning();

  const getCompatibilityStatus = (version: VersionInfo) => {
    const isCompatibleVersion = isCompatible(version);
    const compatInfo = compatibility.find(info => 
      info.version.major === version.major &&
      info.version.minor === version.minor &&
      info.version.patch === version.patch
    );

    return {
      isCompatible: isCompatibleVersion,
      migrationRequired: compatInfo?.migrationRequired || false,
      estimatedTime: compatInfo?.estimatedMigrationTime || 'Unknown',
      tools: compatInfo?.tools || []
    };
  };

  return (
    <GlassCard className="p-6">
      <h3 className="text-lg font-bold mb-4 font-display flex items-center gap-2">
        <Shield size={24} className="text-oneshot-primary" />
        Compatibility Checker
      </h3>
      <div className="space-y-4">
        {compatibility.map((info) => {
          const status = getCompatibilityStatus(info.version);
          return (
            <div
              key={`${info.version.major}.${info.version.minor}.${info.version.patch}`}
              className={`p-4 rounded-lg border ${
                status.isCompatible 
                  ? 'border-green-400/30 bg-green-400/10' 
                  : 'border-red-400/30 bg-red-400/10'
              }`}
            >
              <div className="flex items-center justify-between mb-3">
                <h4 className="font-bold text-oneshot-text">
                  Version {info.version.major}.{info.version.minor}.{info.version.patch}
                </h4>
                <span className={`flex items-center gap-1 ${
                  status.isCompatible ? 'text-green-400' : 'text-red-400'
                }`}>
                  {status.isCompatible ? (
                    <>
                      <CheckCircle size={16} />
                      Compatible
                    </>
                  ) : (
                    <>
                      <XCircle size={16} />
                      Incompatible
                    </>
                  )}
                </span>
              </div>

              <div className="space-y-2 text-sm text-oneshot-text-muted">
                <div className="flex items-center justify-between">
                  <span>Migration Required:</span>
                  <span className={status.migrationRequired ? 'text-yellow-400' : 'text-green-400'}>
                    {status.migrationRequired ? 'Yes' : 'No'}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span>Estimated Time:</span>
                  <span className="text-oneshot-text">{status.estimatedTime}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span>Available Tools:</span>
                  <span className="text-oneshot-text">{status.tools.join(', ')}</span>
                </div>
              </div>

              {info.breakingChanges.length > 0 && (
                <div className="mt-3 p-2 bg-red-400/10 border border-red-400/30 rounded">
                  <h5 className="font-medium text-red-400 mb-1 text-sm">Breaking Changes:</h5>
                  <ul className="text-xs text-oneshot-text-muted space-y-1">
                    {info.breakingChanges.map((change, index) => (
                      <li key={index}>• {change}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </GlassCard>
  );
};

// Version Management Dashboard
export const VersionManagementDashboard: React.FC = () => {
  const { 
    currentVersion, 
    availableVersions, 
    isUpdateAvailable, 
    checkForUpdates, 
    updateToVersion, 
    rollbackToVersion 
  } = useVersioning();

  const [isUpdating, setIsUpdating] = useState(false);
  const [isRollingBack, setIsRollingBack] = useState(false);

  const handleUpdate = async (version: VersionInfo) => {
    setIsUpdating(true);
    try {
      await updateToVersion(version);
    } finally {
      setIsUpdating(false);
    }
  };

  const handleRollback = async (version: VersionInfo) => {
    setIsRollingBack(true);
    try {
      await rollbackToVersion(version);
    } finally {
      setIsRollingBack(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold font-display flex items-center gap-2">
          <GitBranch size={28} className="text-oneshot-primary" />
          Version Management
        </h2>
        <div className="flex gap-2">
          <AnimatedButton
            variant="primary"
            onClick={checkForUpdates}
            className="flex items-center gap-2"
          >
            <ArrowClockwise size={16} />
            Check Updates
          </AnimatedButton>
        </div>
      </div>

      {/* Version Display */}
      <VersionDisplay />

      {/* Available Versions */}
      <GlassCard className="p-6">
        <h3 className="text-lg font-bold mb-4 font-display">Available Versions</h3>
        <div className="space-y-3">
          {availableVersions.map((version) => {
            const isCurrent = version.major === currentVersion.major && 
                             version.minor === currentVersion.minor && 
                             version.patch === currentVersion.patch;
            const isNewer = version.major > currentVersion.major || 
                           (version.major === currentVersion.major && version.minor > currentVersion.minor) ||
                           (version.major === currentVersion.major && version.minor === currentVersion.minor && version.patch > currentVersion.patch);

            return (
              <div
                key={`${version.major}.${version.minor}.${version.patch}`}
                className={`flex items-center justify-between p-3 rounded-lg border ${
                  isCurrent 
                    ? 'border-oneshot-primary bg-oneshot-primary/10' 
                    : 'border-oneshot-border-light hover:border-oneshot-primary/50'
                }`}
              >
                <div className="flex items-center gap-3">
                  <span className="font-mono text-oneshot-text">
                    {version.major}.{version.minor}.{version.patch}
                  </span>
                  {isCurrent && (
                    <span className="px-2 py-1 bg-oneshot-primary/20 text-oneshot-primary text-xs rounded-full">
                      Current
                    </span>
                  )}
                  {isNewer && (
                    <span className="px-2 py-1 bg-oneshot-warning/20 text-oneshot-warning text-xs rounded-full">
                      Update Available
                    </span>
                  )}
                </div>
                <div className="flex gap-2">
                  {isNewer && (
                    <AnimatedButton
                      variant="primary"
                      size="sm"
                      onClick={() => handleUpdate(version)}
                      disabled={isUpdating}
                      className="flex items-center gap-1"
                    >
                      <ArrowUp size={14} />
                      Update
                    </AnimatedButton>
                  )}
                  {!isCurrent && !isNewer && (
                    <AnimatedButton
                      variant="secondary"
                      size="sm"
                      onClick={() => handleRollback(version)}
                      disabled={isRollingBack}
                      className="flex items-center gap-1"
                    >
                      <ArrowDown size={14} />
                      Rollback
                    </AnimatedButton>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </GlassCard>

      {/* Changelog */}
      <ChangelogDisplay />

      {/* Compatibility Checker */}
      <CompatibilityChecker />
    </div>
  );
};

export default VersionManagementDashboard;
