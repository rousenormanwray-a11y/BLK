import React, { useState, useRef, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiService } from '../../services/api';
import { useFeedback } from '../../contexts/FeedbackContext';
import { 
  GlassCard, 
  AnimatedButton, 
  PremiumCard,
  PremiumBadge,
  PremiumLoadingSpinner 
} from '../ui';
import { motion } from 'framer-motion';
import { Camera, CheckCircle, Clock, Coins, Flashlight, Gift, ClockCounterClockwise, MapPin, QrCode, Sparkle, Star, Trophy, XCircle } from 'phosphor-react';

interface QRCode {
  id: string;
  title: string;
  description: string;
  code: string;
  bonus_amount: number;
  bonus_type: 'cash' | 'points' | 'xp';
  location?: {
    name: string;
    address: string;
    coordinates: {
      lat: number;
      lng: number;
    };
  };
  expiry_date?: string;
  max_scans: number;
  current_scans: number;
  is_active: boolean;
  created_at: string;
}

interface QRScan {
  id: string;
  qr_code_id: string;
  user_id: string;
  scanned_at: string;
  bonus_awarded: number;
  bonus_type: string;
  location?: {
    lat: number;
    lng: number;
  };
  qr_code: QRCode;
}

interface QRStats {
  total_scans: number;
  total_bonus_earned: number;
  scans_this_week: number;
  favorite_locations: Array<{
    location: string;
    scans: number;
  }>;
}

const QRBonusScanner: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'scanner' | 'history' | 'available'>('scanner');
  const [isScanning, setIsScanning] = useState(false);
  const [scanResult, setScanResult] = useState<string | null>(null);
  const [flashlightOn, setFlashlightOn] = useState(false);
  const [showScanModal, setShowScanModal] = useState(false);
  const [scannedQR, setScannedQR] = useState<QRCode | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  
  const queryClient = useQueryClient();
  const { showSuccess, showError } = useFeedback();

  // Fetch available QR codes
  const { data: availableQRCodes, isLoading: qrLoading } = useQuery({
    queryKey: ['qr-bonus-available'],
    queryFn: () => apiService.get('/qr-bonus/available'),
  });

  // Fetch user scan history
  const { data: scanHistory, isLoading: historyLoading } = useQuery({
    queryKey: ['qr-bonus-history'],
    queryFn: () => apiService.get('/qr-bonus/scans'),
  });

  // Fetch QR stats
  const { data: qrStats } = useQuery({
    queryKey: ['qr-bonus-stats'],
    queryFn: () => apiService.get('/qr-bonus/stats'),
  });

  // Scan QR code mutation
  const scanQRMutation = useMutation({
    mutationFn: (qrCode: string) => apiService.post('/qr-bonus/scan', { qr_code: qrCode }),
    onSuccess: (response) => {
      const qrData = response.data;
      setScannedQR(qrData.qr_code);
      setShowScanModal(true);
      queryClient.invalidateQueries({ queryKey: ['qr-bonus-history'] });
      queryClient.invalidateQueries({ queryKey: ['qr-bonus-stats'] });
      showSuccess(`Bonus earned! +${qrData.bonus_awarded} ${qrData.bonus_type}`);
    },
    onError: (error: any) => {
      showError(error.message || 'Failed to scan QR code');
    },
  });

  // Start camera for scanning
  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' }
      });
      
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        streamRef.current = stream;
        setIsScanning(true);
      }
    } catch (error) {
      showError('Camera access denied. Please enable camera permissions.');
    }
  };

  // Stop camera
  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    setIsScanning(false);
  };

  // Toggle flashlight
  const toggleFlashlight = () => {
    if (streamRef.current) {
      const videoTrack = streamRef.current.getVideoTracks()[0];
      if (videoTrack && 'applyConstraints' in videoTrack) {
        videoTrack.applyConstraints({
          advanced: [{ torch: !flashlightOn }]
        } as any);
        setFlashlightOn(!flashlightOn);
      }
    }
  };

  // Handle QR code scan
  const handleQRScan = (qrCode: string) => {
    setScanResult(qrCode);
    stopCamera();
    scanQRMutation.mutate(qrCode);
  };

  // Mock QR scanner (in real implementation, you'd use a QR scanning library)
  useEffect(() => {
    if (isScanning && videoRef.current) {
      // This is a mock implementation
      // In real app, you'd use libraries like @zxing/library or jsQR
      const mockQRCode = 'QR_BONUS_' + Math.random().toString(36).substr(2, 9);
      
      // Simulate QR detection after 3 seconds
      const timer = setTimeout(() => {
        handleQRScan(mockQRCode);
      }, 3000);
      
      return () => clearTimeout(timer);
    }
  }, [isScanning]);

  const getBonusIcon = (type: string) => {
    switch (type) {
      case 'cash': return <Coins className="w-5 h-5" />;
      case 'points': return <Star className="w-5 h-5" />;
      case 'xp': return <Trophy className="w-5 h-5" />;
      default: return <Gift className="w-5 h-5" />;
    }
  };

  const getBonusColor = (type: string) => {
    switch (type) {
      case 'cash': return 'text-green-500 bg-green-500/10';
      case 'points': return 'text-blue-500 bg-blue-500/10';
      case 'xp': return 'text-purple-500 bg-purple-500/10';
      default: return 'text-orange-500 bg-orange-500/10';
    }
  };

  const renderScanner = () => (
    <div className="space-y-6">
      {/* Scanner Interface */}
      <GlassCard className="p-6">
        <div className="text-center mb-6">
          <h2 className="text-2xl font-bold text-oneshot-text mb-2">QR Bonus Scanner</h2>
          <p className="text-oneshot-text-muted">
            Scan QR codes at partner venues to earn bonuses
          </p>
        </div>

        {/* Camera View */}
        <div className="relative bg-black rounded-lg overflow-hidden mb-4">
          <video
            ref={videoRef}
            className="w-full h-64 object-cover"
            autoPlay
            playsInline
            muted
          />
          {!isScanning && (
            <div className="absolute inset-0 flex items-center justify-center bg-black/50">
              <div className="text-center text-white">
                <Camera className="w-16 h-16 mx-auto mb-4 opacity-50" />
                <p className="text-lg font-medium">Camera Ready</p>
                <p className="text-sm opacity-75">Tap to start scanning</p>
              </div>
            </div>
          )}
          
          {/* Scanning Overlay */}
          {isScanning && (
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="w-48 h-48 border-2 border-oneshot-primary rounded-lg relative">
                <div className="absolute top-0 left-0 w-6 h-6 border-t-2 border-l-2 border-oneshot-primary"></div>
                <div className="absolute top-0 right-0 w-6 h-6 border-t-2 border-r-2 border-oneshot-primary"></div>
                <div className="absolute bottom-0 left-0 w-6 h-6 border-b-2 border-l-2 border-oneshot-primary"></div>
                <div className="absolute bottom-0 right-0 w-6 h-6 border-b-2 border-r-2 border-oneshot-primary"></div>
                <div className="absolute inset-0 flex items-center justify-center">
                  <motion.div
                    className="w-2 h-2 bg-oneshot-primary rounded-full"
                    animate={{ scale: [1, 1.5, 1] }}
                    transition={{ duration: 1, repeat: Infinity }}
                  />
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Scanner Controls */}
        <div className="flex items-center justify-center gap-4">
          {!isScanning ? (
            <AnimatedButton
              onClick={startCamera}
              className="flex items-center gap-2"
            >
              <Camera className="w-5 h-5" />
              Start Scanning
            </AnimatedButton>
          ) : (
            <>
              <AnimatedButton
                onClick={stopCamera}
                variant="secondary"
                className="flex items-center gap-2"
              >
                <XCircle className="w-5 h-5" />
                Stop
              </AnimatedButton>
              <AnimatedButton
                onClick={toggleFlashlight}
                className="flex items-center gap-2"
              >
                {flashlightOn ? (
                  <Flashlight className="w-5 h-5" />
                ) : (
                  <Flashlight className="w-5 h-5" />
                )}
                {flashlightOn ? 'Flash Off' : 'Flash On'}
              </AnimatedButton>
            </>
          )}
        </div>
      </GlassCard>

      {/* Quick Stats */}
      {qrStats && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <PremiumCard className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-oneshot-text-muted">Total Scans</p>
                <p className="text-2xl font-bold text-oneshot-text">{(qrStats as any)?.total_scans}</p>
              </div>
              <div className="p-3 bg-blue-500/10 rounded-full">
                <QrCode className="w-6 h-6 text-blue-500" />
              </div>
            </div>
          </PremiumCard>

          <PremiumCard className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-oneshot-text-muted">Bonus Earned</p>
                <p className="text-2xl font-bold text-oneshot-text">₦{(qrStats as any)?.total_bonus_earned?.toLocaleString()}</p>
              </div>
              <div className="p-3 bg-green-500/10 rounded-full">
                <Gift className="w-6 h-6 text-green-500" />
              </div>
            </div>
          </PremiumCard>

          <PremiumCard className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-oneshot-text-muted">This Week</p>
                <p className="text-2xl font-bold text-oneshot-text">{(qrStats as any)?.scans_this_week}</p>
              </div>
              <div className="p-3 bg-purple-500/10 rounded-full">
                <Sparkle className="w-6 h-6 text-purple-500" />
              </div>
            </div>
          </PremiumCard>
        </div>
      )}
    </div>
  );

  const renderAvailable = () => (
    <div className="space-y-6">
      <div className="text-center mb-6">
        <h2 className="text-2xl font-bold text-oneshot-text mb-2">Available QR Bonuses</h2>
        <p className="text-oneshot-text-muted">
          Find these QR codes at partner venues to earn bonuses
        </p>
      </div>

      {qrLoading ? (
        <div className="flex justify-center py-12">
          <PremiumLoadingSpinner />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {(availableQRCodes as any)?.map((qr: any) => (
            <motion.div
              key={qr.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
            >
              <PremiumCard className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <h3 className="font-semibold text-oneshot-text mb-1">{qr.title}</h3>
                    <p className="text-sm text-oneshot-text-muted">{qr.description}</p>
                  </div>
                  <PremiumBadge className={getBonusColor(qr.bonus_type)}>
                    {getBonusIcon(qr.bonus_type)}
                    <span className="ml-1">+{qr.bonus_amount}</span>
                  </PremiumBadge>
                </div>

                {qr.location && (
                  <div className="flex items-center gap-2 mb-4 text-sm text-oneshot-text-muted">
                    <MapPin className="w-4 h-4" />
                    <span>{qr.location.name}</span>
                  </div>
                )}

                <div className="flex items-center justify-between text-sm">
                  <div className="flex items-center gap-4">
                    <span className="text-oneshot-text-muted">
                      {qr.current_scans}/{qr.max_scans} scans
                    </span>
                    {qr.expiry_date && (
                      <span className="text-oneshot-text-muted">
                        <Clock className="w-4 h-4 inline mr-1" />
                        Expires {new Date(qr.expiry_date).toLocaleDateString()}
                      </span>
                    )}
                  </div>
                  <div className={`px-2 py-1 rounded text-xs ${
                    qr.is_active 
                      ? 'bg-green-500/10 text-green-500' 
                      : 'bg-red-500/10 text-red-500'
                  }`}>
                    {qr.is_active ? 'Active' : 'Inactive'}
                  </div>
                </div>
              </PremiumCard>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );

  const renderHistory = () => (
    <div className="space-y-6">
      <div className="text-center mb-6">
        <h2 className="text-2xl font-bold text-oneshot-text mb-2">Scan History</h2>
        <p className="text-oneshot-text-muted">
          Your QR code scanning history and earned bonuses
        </p>
      </div>

      {historyLoading ? (
        <div className="flex justify-center py-12">
          <PremiumLoadingSpinner />
        </div>
      ) : (
        <div className="space-y-4">
          {(scanHistory as any)?.map((scan: any) => (
            <motion.div
              key={scan.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
            >
              <GlassCard className="p-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className={`p-3 rounded-full ${getBonusColor(scan.bonus_type)}`}>
                      <QrCode className="w-6 h-6" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-oneshot-text">{scan.qr_code.title}</h3>
                      <p className="text-sm text-oneshot-text-muted">
                        {scan.qr_code.description}
                      </p>
                      <p className="text-xs text-oneshot-text-muted mt-1">
                        {new Date(scan.scanned_at).toLocaleString()}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <PremiumBadge className={getBonusColor(scan.bonus_type)}>
                      {getBonusIcon(scan.bonus_type)}
                      <span className="ml-1">+{scan.bonus_awarded}</span>
                    </PremiumBadge>
                    <div className="flex items-center gap-1 mt-2 text-green-500">
                      <CheckCircle className="w-4 h-4" />
                      <span className="text-sm">Earned</span>
                    </div>
                  </div>
                </div>
              </GlassCard>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );

  return (
    <div className="min-h-screen bg-oneshot-bg">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-oneshot-text mb-2">QR Bonus Scanner</h1>
          <p className="text-oneshot-text-muted">
            Scan QR codes at partner venues to earn cash, points, and XP bonuses
          </p>
        </div>

        {/* Tabs */}
        <div className="flex gap-1 mb-8 bg-oneshot-card p-1 rounded-lg w-fit mx-auto">
          {[
            { key: 'scanner', label: 'Scanner', icon: QrCode },
            { key: 'available', label: 'Available', icon: Gift },
            { key: 'history', label: 'History', icon: ClockCounterClockwise },
          ].map(({ key, label, icon: IconComponent }) => (
            <button
              key={key}
              onClick={() => setActiveTab(key as any)}
              className={`flex items-center gap-2 px-4 py-2 rounded-md transition-colors ${
                activeTab === key
                  ? 'bg-oneshot-primary text-white'
                  : 'text-oneshot-text hover:bg-oneshot-hover'
              }`}
            >
              <IconComponent className="w-4 h-4" />
              {label}
            </button>
          ))}
        </div>

        {/* Content */}
        {activeTab === 'scanner' && renderScanner()}
        {activeTab === 'available' && renderAvailable()}
        {activeTab === 'history' && renderHistory()}

        {/* Scan Result Modal */}
        {showScanModal && scannedQR && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.3 }}
            >
              <GlassCard className="p-8 w-full max-w-md text-center">
                <div className="mb-6">
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
                    className={`w-20 h-20 mx-auto rounded-full flex items-center justify-center ${getBonusColor(scannedQR.bonus_type)}`}
                  >
                    {getBonusIcon(scannedQR.bonus_type)}
                  </motion.div>
                </div>
                
                <h3 className="text-2xl font-bold text-oneshot-text mb-2">
                  Bonus Earned!
                </h3>
                <p className="text-oneshot-text-muted mb-4">
                  {scannedQR.title}
                </p>
                
                <div className="bg-oneshot-card rounded-lg p-4 mb-6">
                  <div className="text-3xl font-bold text-oneshot-primary mb-1">
                    +{scannedQR.bonus_amount}
                  </div>
                  <div className="text-sm text-oneshot-text-muted uppercase">
                    {scannedQR.bonus_type}
                  </div>
                </div>
                
                <AnimatedButton
                  onClick={() => {
                    setShowScanModal(false);
                    setScannedQR(null);
                  }}
                  className="w-full"
                >
                  Continue
                </AnimatedButton>
              </GlassCard>
            </motion.div>
          </div>
        )}
      </div>
    </div>
  );
};

export default QRBonusScanner;
