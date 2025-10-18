import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Buildings, 
  MapPin, 
  Phone, 
  Envelope, 
  Camera, 
  Upload, 
  CheckCircle, 
  XCircle, 
  ArrowRight, 
  ArrowLeft,
  Clock,
  Users,
  Star,
  Shield,
  Globe,
  Sun,
  Moon
} from 'phosphor-react';
import { 
  GlassCard, 
  AnimatedButton, 
  PremiumTypography,
  PremiumLoadingSpinner,
  SuccessAnimation,
  PageTransition
} from '../ui';
import { apiService } from '../../services/api';

interface VenueRegistrationData {
  // Business Information
  businessName: string;
  businessType: 'snooker_hall' | 'pool_hall' | 'sports_center' | 'entertainment_center';
  description: string;
  
  // Contact Information
  ownerName: string;
  email: string;
  phone: string;
  alternatePhone?: string;
  
  // Location Information
  address: string;
  city: string;
  state: string;
  landmark?: string;
  coordinates?: {
    latitude: number;
    longitude: number;
  };
  
  // Venue Details
  totalTables: number;
  hourlyRate: number;
  amenities: string[];
  operatingHours: {
    [key: string]: {
      open: string;
      close: string;
      isClosed: boolean;
    };
  };
  
  // Media
  photos: File[];
  businessLicense?: File;
  taxCertificate?: File;
  
  // Additional Information
  website?: string;
  socialMedia?: {
    facebook?: string;
    instagram?: string;
    twitter?: string;
  };
  specialFeatures: string[];
  targetAudience: string[];
}

const VenueRegistration: React.FC = () => {
  const [currentStep, setCurrentStep] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const navigate = useNavigate();

  const [formData, setFormData] = useState<VenueRegistrationData>({
    businessName: '',
    businessType: 'snooker_hall',
    description: '',
    ownerName: '',
    email: '',
    phone: '',
    alternatePhone: '',
    address: '',
    city: '',
    state: '',
    landmark: '',
    coordinates: undefined,
    totalTables: 1,
    hourlyRate: 1000,
    amenities: [],
    operatingHours: {
      monday: { open: '08:00', close: '22:00', isClosed: false },
      tuesday: { open: '08:00', close: '22:00', isClosed: false },
      wednesday: { open: '08:00', close: '22:00', isClosed: false },
      thursday: { open: '08:00', close: '22:00', isClosed: false },
      friday: { open: '08:00', close: '23:00', isClosed: false },
      saturday: { open: '09:00', close: '23:00', isClosed: false },
      sunday: { open: '10:00', close: '21:00', isClosed: false }
    },
    photos: [],
    businessLicense: undefined,
    taxCertificate: undefined,
    website: '',
    socialMedia: {},
    specialFeatures: [],
    targetAudience: []
  });

  const steps = [
    { id: 1, title: 'Business Info', icon: <Buildings size={20} /> },
    { id: 2, title: 'Contact Details', icon: <Phone size={20} /> },
    { id: 3, title: 'Location', icon: <MapPin size={20} /> },
    { id: 4, title: 'Venue Setup', icon: <Users size={20} /> },
    { id: 5, title: 'Operating Hours', icon: <Clock size={20} /> },
    { id: 6, title: 'Photos & Documents', icon: <Camera size={20} /> },
    { id: 7, title: 'Review & Submit', icon: <CheckCircle size={20} /> }
  ];

  const businessTypes = [
    { value: 'snooker_hall', label: 'Snooker Hall', description: 'Dedicated snooker venue' },
    { value: 'pool_hall', label: 'Pool Hall', description: 'Pool and billiards venue' },
    { value: 'sports_center', label: 'Sports Center', description: 'Multi-sport facility' },
    { value: 'entertainment_center', label: 'Entertainment Center', description: 'Gaming and entertainment' }
  ];

  const amenities = [
    'Air Conditioning',
    'Parking',
    'Food & Drinks',
    'WiFi',
    'Music System',
    'TV Screens',
    'Tournament Area',
    'VIP Section',
    'Locker Rooms',
    'Pro Shop',
    'Bar',
    'Restaurant'
  ];

  const nigerianStates = [
    'Abia', 'Adamawa', 'Akwa Ibom', 'Anambra', 'Bauchi', 'Bayelsa', 'Benue', 'Borno',
    'Cross River', 'Delta', 'Ebonyi', 'Edo', 'Ekiti', 'Enugu', 'FCT', 'Gombe',
    'Imo', 'Jigawa', 'Kaduna', 'Kano', 'Katsina', 'Kebbi', 'Kogi', 'Kwara',
    'Lagos', 'Nasarawa', 'Niger', 'Ogun', 'Ondo', 'Osun', 'Oyo', 'Plateau',
    'Rivers', 'Sokoto', 'Taraba', 'Yobe', 'Zamfara'
  ];

  const handleInputChange = (field: keyof VenueRegistrationData, value: any) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleArrayToggle = (field: 'amenities' | 'specialFeatures' | 'targetAudience', value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: prev[field].includes(value)
        ? prev[field].filter(item => item !== value)
        : [...prev[field], value]
    }));
  };

  const handleFileUpload = (field: 'photos' | 'businessLicense' | 'taxCertificate', files: FileList | null) => {
    if (!files) return;
    
    if (field === 'photos') {
      setFormData(prev => ({
        ...prev,
        photos: [...prev.photos, ...Array.from(files)]
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        [field]: files[0]
      }));
    }
  };

  const validateStep = (step: number): boolean => {
    switch (step) {
      case 1:
        return !!(formData.businessName && formData.businessType && formData.description);
      case 2:
        return !!(formData.ownerName && formData.email && formData.phone);
      case 3:
        return !!(formData.address && formData.city && formData.state);
      case 4:
        return !!(formData.totalTables > 0 && formData.hourlyRate > 0);
      case 5:
        return true; // Operating hours have defaults
      case 6:
        return formData.photos.length > 0;
      case 7:
        return true; // Review step
      default:
        return false;
    }
  };

  const nextStep = () => {
    if (validateStep(currentStep)) {
      setError('');
      setCurrentStep(prev => Math.min(prev + 1, steps.length));
    } else {
      setError('Please fill in all required fields');
    }
  };

  const prevStep = () => {
    setCurrentStep(prev => Math.max(prev - 1, 1));
    setError('');
  };

  const handleSubmit = async () => {
    setIsLoading(true);
    setError('');

    try {
      // Create FormData for file uploads
      const submitData = new FormData();
      
      // Add all form data
      Object.entries(formData).forEach(([key, value]) => {
        if (key === 'photos' && Array.isArray(value)) {
          value.forEach((file, index) => {
            submitData.append(`photos[${index}]`, file);
          });
        } else if (key === 'businessLicense' || key === 'taxCertificate') {
          if (value) {
            submitData.append(key, value as File);
          }
        } else if (typeof value === 'object' && value !== null) {
          submitData.append(key, JSON.stringify(value));
        } else {
          submitData.append(key, value as string);
        }
      });

      // Submit to backend
      const response = await apiService.request('/venues/register', {
        method: 'POST',
        body: submitData,
        headers: {
          // Don't set Content-Type, let browser set it for FormData
        }
      });

      if (response.success) {
        setSuccess(true);
        setTimeout(() => {
          navigate('/venue-owner/dashboard');
        }, 3000);
      } else {
        setError(response.message || 'Registration failed. Please try again.');
      }
    } catch (error) {
      console.error('Venue registration error:', error);
      setError('Registration failed. Please check your connection and try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const renderStepContent = () => {
    switch (currentStep) {
      case 1:
        return (
          <div className="space-y-6">
            <PremiumTypography variant="h2" className="text-center mb-6">
              Business Information
            </PremiumTypography>
            
            <div>
              <label className="block text-sm font-medium mb-2">Business Name *</label>
              <input
                type="text"
                value={formData.businessName}
                onChange={(e) => handleInputChange('businessName', e.target.value)}
                className="w-full px-4 py-3 bg-oneshot-card border border-oneshot-border rounded-lg focus:ring-2 focus:ring-oneshot-primary focus:border-transparent"
                placeholder="e.g., Lagos Snooker Palace"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Business Type *</label>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {businessTypes.map((type) => (
                  <motion.div
                    key={type.value}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    <label className={`block p-4 border-2 rounded-lg cursor-pointer transition-all ${
                      formData.businessType === type.value
                        ? 'border-oneshot-primary bg-oneshot-primary/10'
                        : 'border-oneshot-border hover:border-oneshot-primary/50'
                    }`}>
                      <input
                        type="radio"
                        name="businessType"
                        value={type.value}
                        checked={formData.businessType === type.value}
                        onChange={(e) => handleInputChange('businessType', e.target.value)}
                        className="sr-only"
                      />
                      <div className="font-medium">{type.label}</div>
                      <div className="text-sm text-oneshot-text-muted">{type.description}</div>
                    </label>
                  </motion.div>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Business Description *</label>
              <textarea
                value={formData.description}
                onChange={(e) => handleInputChange('description', e.target.value)}
                rows={4}
                className="w-full px-4 py-3 bg-oneshot-card border border-oneshot-border rounded-lg focus:ring-2 focus:ring-oneshot-primary focus:border-transparent"
                placeholder="Describe your venue, what makes it special, and what players can expect..."
              />
            </div>
          </div>
        );

      case 2:
        return (
          <div className="space-y-6">
            <PremiumTypography variant="h2" className="text-center mb-6">
              Contact Information
            </PremiumTypography>
            
            <div>
              <label className="block text-sm font-medium mb-2">Owner/Manager Name *</label>
              <input
                type="text"
                value={formData.ownerName}
                onChange={(e) => handleInputChange('ownerName', e.target.value)}
                className="w-full px-4 py-3 bg-oneshot-card border border-oneshot-border rounded-lg focus:ring-2 focus:ring-oneshot-primary focus:border-transparent"
                placeholder="Your full name"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-2">Email Address *</label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => handleInputChange('email', e.target.value)}
                  className="w-full px-4 py-3 bg-oneshot-card border border-oneshot-border rounded-lg focus:ring-2 focus:ring-oneshot-primary focus:border-transparent"
                  placeholder="owner@venue.com"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Phone Number *</label>
                <input
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => handleInputChange('phone', e.target.value)}
                  className="w-full px-4 py-3 bg-oneshot-card border border-oneshot-border rounded-lg focus:ring-2 focus:ring-oneshot-primary focus:border-transparent"
                  placeholder="08012345678"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Alternate Phone (Optional)</label>
              <input
                type="tel"
                value={formData.alternatePhone}
                onChange={(e) => handleInputChange('alternatePhone', e.target.value)}
                className="w-full px-4 py-3 bg-oneshot-card border border-oneshot-border rounded-lg focus:ring-2 focus:ring-oneshot-primary focus:border-transparent"
                placeholder="08087654321"
              />
            </div>
          </div>
        );

      case 3:
        return (
          <div className="space-y-6">
            <PremiumTypography variant="h2" className="text-center mb-6">
              Location Details
            </PremiumTypography>
            
            <div>
              <label className="block text-sm font-medium mb-2">Full Address *</label>
              <input
                type="text"
                value={formData.address}
                onChange={(e) => handleInputChange('address', e.target.value)}
                className="w-full px-4 py-3 bg-oneshot-card border border-oneshot-border rounded-lg focus:ring-2 focus:ring-oneshot-primary focus:border-transparent"
                placeholder="123 Victoria Island, Lagos"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-2">City *</label>
                <input
                  type="text"
                  value={formData.city}
                  onChange={(e) => handleInputChange('city', e.target.value)}
                  className="w-full px-4 py-3 bg-oneshot-card border border-oneshot-border rounded-lg focus:ring-2 focus:ring-oneshot-primary focus:border-transparent"
                  placeholder="Lagos"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">State *</label>
                <select
                  value={formData.state}
                  onChange={(e) => handleInputChange('state', e.target.value)}
                  className="w-full px-4 py-3 bg-oneshot-card border border-oneshot-border rounded-lg focus:ring-2 focus:ring-oneshot-primary focus:border-transparent"
                >
                  <option value="">Select State</option>
                  {nigerianStates.map(state => (
                    <option key={state} value={state}>{state}</option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Landmark (Optional)</label>
              <input
                type="text"
                value={formData.landmark}
                onChange={(e) => handleInputChange('landmark', e.target.value)}
                className="w-full px-4 py-3 bg-oneshot-card border border-oneshot-border rounded-lg focus:ring-2 focus:ring-oneshot-primary focus:border-transparent"
                placeholder="Near Shoprite, opposite GTBank"
              />
            </div>
          </div>
        );

      case 4:
        return (
          <div className="space-y-6">
            <PremiumTypography variant="h2" className="text-center mb-6">
              Venue Setup
            </PremiumTypography>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-2">Number of Tables *</label>
                <input
                  type="number"
                  min="1"
                  value={formData.totalTables}
                  onChange={(e) => handleInputChange('totalTables', parseInt(e.target.value))}
                  className="w-full px-4 py-3 bg-oneshot-card border border-oneshot-border rounded-lg focus:ring-2 focus:ring-oneshot-primary focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Hourly Rate (₦) *</label>
                <input
                  type="number"
                  min="100"
                  value={formData.hourlyRate}
                  onChange={(e) => handleInputChange('hourlyRate', parseInt(e.target.value))}
                  className="w-full px-4 py-3 bg-oneshot-card border border-oneshot-border rounded-lg focus:ring-2 focus:ring-oneshot-primary focus:border-transparent"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Amenities</label>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                {amenities.map((amenity) => (
                  <motion.label
                    key={amenity}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    className={`flex items-center p-3 border-2 rounded-lg cursor-pointer transition-all ${
                      formData.amenities.includes(amenity)
                        ? 'border-oneshot-primary bg-oneshot-primary/10'
                        : 'border-oneshot-border hover:border-oneshot-primary/50'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={formData.amenities.includes(amenity)}
                      onChange={() => handleArrayToggle('amenities', amenity)}
                      className="sr-only"
                    />
                    <span className="text-sm font-medium">{amenity}</span>
                  </motion.label>
                ))}
              </div>
            </div>
          </div>
        );

      case 5:
        return (
          <div className="space-y-6">
            <PremiumTypography variant="h2" className="text-center mb-6">
              Operating Hours
            </PremiumTypography>
            
            <div className="space-y-4">
              {Object.entries(formData.operatingHours).map(([day, hours]) => (
                <div key={day} className="flex items-center space-x-4 p-4 bg-oneshot-card rounded-lg">
                  <div className="w-20">
                    <label className="flex items-center">
                      <input
                        type="checkbox"
                        checked={!hours.isClosed}
                        onChange={(e) => {
                          const newHours = { ...formData.operatingHours };
                          newHours[day] = { ...hours, isClosed: !e.target.checked };
                          handleInputChange('operatingHours', newHours);
                        }}
                        className="mr-2"
                      />
                      <span className="font-medium capitalize">{day}</span>
                    </label>
                  </div>
                  
                  {!hours.isClosed && (
                    <div className="flex items-center space-x-2">
                      <input
                        type="time"
                        value={hours.open}
                        onChange={(e) => {
                          const newHours = { ...formData.operatingHours };
                          newHours[day] = { ...hours, open: e.target.value };
                          handleInputChange('operatingHours', newHours);
                        }}
                        className="px-3 py-2 bg-oneshot-bg border border-oneshot-border rounded"
                      />
                      <span>to</span>
                      <input
                        type="time"
                        value={hours.close}
                        onChange={(e) => {
                          const newHours = { ...formData.operatingHours };
                          newHours[day] = { ...hours, close: e.target.value };
                          handleInputChange('operatingHours', newHours);
                        }}
                        className="px-3 py-2 bg-oneshot-bg border border-oneshot-border rounded"
                      />
                    </div>
                  )}
                  
                  {hours.isClosed && (
                    <span className="text-oneshot-text-muted">Closed</span>
                  )}
                </div>
              ))}
            </div>
          </div>
        );

      case 6:
        return (
          <div className="space-y-6">
            <PremiumTypography variant="h2" className="text-center mb-6">
              Photos & Documents
            </PremiumTypography>
            
            <div>
              <label className="block text-sm font-medium mb-2">Venue Photos * (At least 3)</label>
              <div className="border-2 border-dashed border-oneshot-border rounded-lg p-6 text-center">
                <input
                  type="file"
                  multiple
                  accept="image/*"
                  onChange={(e) => handleFileUpload('photos', e.target.files)}
                  className="hidden"
                  id="photos-upload"
                />
                <label htmlFor="photos-upload" className="cursor-pointer">
                  <Camera size={48} className="mx-auto mb-4 text-oneshot-text-muted" />
                  <div className="text-lg font-medium mb-2">Upload Venue Photos</div>
                  <div className="text-sm text-oneshot-text-muted">
                    Upload at least 3 photos of your venue (interior, exterior, tables)
                  </div>
                </label>
              </div>
              
              {formData.photos.length > 0 && (
                <div className="mt-4 grid grid-cols-2 md:grid-cols-3 gap-4">
                  {formData.photos.map((file, index) => (
                    <div key={index} className="relative">
                      <img
                        src={URL.createObjectURL(file)}
                        alt={`Venue photo ${index + 1}`}
                        className="w-full h-32 object-cover rounded-lg"
                      />
                      <button
                        onClick={() => {
                          const newPhotos = formData.photos.filter((_, i) => i !== index);
                          handleInputChange('photos', newPhotos);
                        }}
                        className="absolute top-2 right-2 bg-red-500 text-white rounded-full p-1"
                      >
                        <XCircle size={16} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-2">Business License (Optional)</label>
                <input
                  type="file"
                  accept=".pdf,.jpg,.jpeg,.png"
                  onChange={(e) => handleFileUpload('businessLicense', e.target.files)}
                  className="w-full px-4 py-3 bg-oneshot-card border border-oneshot-border rounded-lg"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Tax Certificate (Optional)</label>
                <input
                  type="file"
                  accept=".pdf,.jpg,.jpeg,.png"
                  onChange={(e) => handleFileUpload('taxCertificate', e.target.files)}
                  className="w-full px-4 py-3 bg-oneshot-card border border-oneshot-border rounded-lg"
                />
              </div>
            </div>
          </div>
        );

      case 7:
        return (
          <div className="space-y-6">
            <PremiumTypography variant="h2" className="text-center mb-6">
              Review & Submit
            </PremiumTypography>
            
            <div className="space-y-4">
              <GlassCard className="p-6">
                <h3 className="text-lg font-semibold mb-4">Business Information</h3>
                <div className="space-y-2 text-sm">
                  <div><strong>Name:</strong> {formData.businessName}</div>
                  <div><strong>Type:</strong> {businessTypes.find(t => t.value === formData.businessType)?.label}</div>
                  <div><strong>Description:</strong> {formData.description}</div>
                </div>
              </GlassCard>

              <GlassCard className="p-6">
                <h3 className="text-lg font-semibold mb-4">Contact Information</h3>
                <div className="space-y-2 text-sm">
                  <div><strong>Owner:</strong> {formData.ownerName}</div>
                  <div><strong>Email:</strong> {formData.email}</div>
                  <div><strong>Phone:</strong> {formData.phone}</div>
                  {formData.alternatePhone && <div><strong>Alternate:</strong> {formData.alternatePhone}</div>}
                </div>
              </GlassCard>

              <GlassCard className="p-6">
                <h3 className="text-lg font-semibold mb-4">Location</h3>
                <div className="space-y-2 text-sm">
                  <div><strong>Address:</strong> {formData.address}</div>
                  <div><strong>City:</strong> {formData.city}</div>
                  <div><strong>State:</strong> {formData.state}</div>
                  {formData.landmark && <div><strong>Landmark:</strong> {formData.landmark}</div>}
                </div>
              </GlassCard>

              <GlassCard className="p-6">
                <h3 className="text-lg font-semibold mb-4">Venue Details</h3>
                <div className="space-y-2 text-sm">
                  <div><strong>Tables:</strong> {formData.totalTables}</div>
                  <div><strong>Hourly Rate:</strong> ₦{formData.hourlyRate.toLocaleString()}</div>
                  <div><strong>Amenities:</strong> {formData.amenities.join(', ')}</div>
                </div>
              </GlassCard>

              <GlassCard className="p-6">
                <h3 className="text-lg font-semibold mb-4">Photos</h3>
                <div className="text-sm">
                  <div><strong>Uploaded:</strong> {formData.photos.length} photos</div>
                </div>
              </GlassCard>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  if (success) {
    return (
      <PageTransition>
        <div className="min-h-screen bg-oneshot-bg flex items-center justify-center p-4">
          <GlassCard className="max-w-md w-full p-8 text-center">
            <SuccessAnimation />
            <PremiumTypography variant="h2" className="mt-6 mb-4">
              Registration Submitted!
            </PremiumTypography>
            <PremiumTypography variant="body" color="muted" className="mb-6">
              Your venue registration has been submitted successfully. Our team will review your application and get back to you within 24-48 hours.
            </PremiumTypography>
            <AnimatedButton
              onClick={() => navigate('/venue-owner/dashboard')}
              className="w-full"
            >
              Go to Dashboard
            </AnimatedButton>
          </GlassCard>
        </div>
      </PageTransition>
    );
  }

  return (
    <PageTransition>
      <div className="min-h-screen bg-oneshot-bg p-4">
        <div className="max-w-4xl mx-auto">
          {/* Header */}
          <div className="text-center mb-8">
            <PremiumTypography variant="h1" className="mb-4">
              Register Your Venue
            </PremiumTypography>
            <PremiumTypography variant="body" color="muted">
              Join OneShot's network of premium snooker venues and start earning from every game played at your location.
            </PremiumTypography>
          </div>

          {/* Progress Steps */}
          <div className="mb-8">
            <div className="flex items-center justify-between">
              {steps.map((step, index) => (
                <div key={step.id} className="flex items-center">
                  <div className={`flex items-center justify-center w-10 h-10 rounded-full border-2 transition-all ${
                    currentStep >= step.id
                      ? 'border-oneshot-primary bg-oneshot-primary text-oneshot-bg'
                      : 'border-oneshot-border text-oneshot-text-muted'
                  }`}>
                    {currentStep > step.id ? <CheckCircle size={20} /> : step.icon}
                  </div>
                  <div className="ml-3 hidden md:block">
                    <div className={`text-sm font-medium ${
                      currentStep >= step.id ? 'text-oneshot-primary' : 'text-oneshot-text-muted'
                    }`}>
                      {step.title}
                    </div>
                  </div>
                  {index < steps.length - 1 && (
                    <div className={`w-8 h-0.5 mx-4 ${
                      currentStep > step.id ? 'bg-oneshot-primary' : 'bg-oneshot-border'
                    }`} />
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Step Content */}
          <GlassCard className="p-8 mb-6">
            <AnimatePresence mode="wait">
              <motion.div
                key={currentStep}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.3 }}
              >
                {renderStepContent()}
              </motion.div>
            </AnimatePresence>
          </GlassCard>

          {/* Error Message */}
          {error && (
            <div className="mb-6 p-4 bg-red-500/10 border border-red-500/20 rounded-lg text-red-400 text-center">
              {error}
            </div>
          )}

          {/* Navigation */}
          <div className="flex justify-between">
            <AnimatedButton
              onClick={prevStep}
              disabled={currentStep === 1}
              variant="outline"
              className="flex items-center"
            >
              <ArrowLeft size={20} className="mr-2" />
              Previous
            </AnimatedButton>

            {currentStep < steps.length ? (
              <AnimatedButton
                onClick={nextStep}
                disabled={!validateStep(currentStep)}
                className="flex items-center"
              >
                Next
                <ArrowRight size={20} className="ml-2" />
              </AnimatedButton>
            ) : (
              <AnimatedButton
                onClick={handleSubmit}
                disabled={isLoading}
                className="flex items-center"
              >
                {isLoading ? (
                  <>
                    <PremiumLoadingSpinner size="sm" className="mr-2" />
                    Submitting...
                  </>
                ) : (
                  <>
                    Submit Registration
                    <CheckCircle size={20} className="ml-2" />
                  </>
                )}
              </AnimatedButton>
            )}
          </div>
        </div>
      </div>
    </PageTransition>
  );
};

export default VenueRegistration;
