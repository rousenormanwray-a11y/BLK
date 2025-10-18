import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiService } from '../../services/api';
import { useAuth } from '../../contexts/AuthContext';
import { useFeedback } from '../../contexts/FeedbackContext';
import { useResponsive } from '../../contexts/ResponsiveContext';
import { 
  GlassCard, 
  AnimatedButton, 
  PremiumCard,
  PremiumBadge,
  PremiumLoadingSpinner,
  PremiumModal,
  PremiumToast
} from '../ui';
import { PoolIcons } from '../icons/PoolIcons';
import { 
  ShieldCheckIcon,
  DocumentTextIcon,
  CameraIcon,
  UserIcon,
  CalendarIcon,
  MapPinIcon,
  CheckCircleIcon,
  XCircleIcon,
  ExclamationTriangleIcon,
  InformationCircleIcon,
  EyeIcon,
  EyeSlashIcon,
  UploadIcon,
  TrashIcon,
  PencilIcon,
  ClockIcon,
  StarIcon,
  LockClosedIcon,
  KeyIcon,
  IdentificationIcon,
  CreditCardIcon,
  BanknotesIcon,
  BuildingOfficeIcon,
  PhoneIcon,
  EnvelopeIcon,
  GlobeAltIcon,
  DocumentDuplicateIcon,
  ClipboardDocumentListIcon,
  ExclamationCircleIcon
} from '@heroicons/react/24/outline';
import { 
  ShieldCheckIcon as ShieldCheckSolidIcon,
  CheckCircleIcon as CheckCircleSolidIcon,
  XCircleIcon as XCircleSolidIcon,
  ExclamationTriangleIcon as ExclamationTriangleSolidIcon,
  InformationCircleIcon as InformationCircleSolidIcon,
  StarIcon as StarSolidIcon,
  LockClosedIcon as LockClosedSolidIcon,
  KeyIcon as KeySolidIcon,
  IdentificationIcon as IdentificationSolidIcon,
  CreditCardIcon as CreditCardSolidIcon,
  BanknotesIcon as BanknotesSolidIcon,
  BuildingOfficeIcon as BuildingOfficeSolidIcon,
  PhoneIcon as PhoneSolidIcon,
  EnvelopeIcon as EnvelopeSolidIcon,
  GlobeAltIcon as GlobeAltSolidIcon,
  DocumentDuplicateIcon as DocumentDuplicateSolidIcon,
  ClipboardDocumentListIcon as ClipboardDocumentListSolidIcon,
  ExclamationCircleIcon as ExclamationCircleSolidIcon
} from '@heroicons/react/24/solid';

interface KYCVerification {
  id: string;
  user_id: string;
  status: 'pending' | 'approved' | 'rejected' | 'expired' | 'under_review';
  type: 'individual' | 'business' | 'seller' | 'staker';
  level: 'basic' | 'intermediate' | 'advanced' | 'premium';
  documents: KYCDocument[];
  personal_info: PersonalInfo;
  business_info?: BusinessInfo;
  verification_date: string;
  expiry_date: string;
  rejection_reason?: string;
  admin_notes?: string;
  created_at: string;
  updated_at: string;
}

interface KYCDocument {
  id: string;
  type: 'passport' | 'national_id' | 'drivers_license' | 'utility_bill' | 'bank_statement' | 'business_license' | 'tax_certificate';
  status: 'pending' | 'approved' | 'rejected';
  file_url: string;
  file_name: string;
  file_size: number;
  uploaded_at: string;
  verified_at?: string;
  rejection_reason?: string;
}

interface PersonalInfo {
  first_name: string;
  last_name: string;
  middle_name?: string;
  date_of_birth: string;
  gender: 'male' | 'female' | 'other';
  nationality: string;
  phone_number: string;
  email: string;
  address: Address;
  occupation?: string;
  income_range?: string;
}

interface BusinessInfo {
  business_name: string;
  business_type: string;
  registration_number: string;
  tax_id: string;
  business_address: Address;
  contact_person: string;
  contact_phone: string;
  contact_email: string;
  website?: string;
  years_in_business: number;
  annual_revenue?: string;
}

interface Address {
  street: string;
  city: string;
  state: string;
  country: string;
  postal_code: string;
}

interface KYCRequirement {
  type: string;
  required: boolean;
  description: string;
  documents: string[];
  age_requirement?: number;
  income_requirement?: string;
}

const KYCVerificationSystem: React.FC = () => {
  const { user } = useAuth();
  const { showSuccess, showError } = useFeedback();
  const { isMobile, isTablet } = useResponsive();
  const queryClient = useQueryClient();
  
  // State management
  const [selectedVerification, setSelectedVerification] = useState<KYCVerification | null>(null);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [activeTab, setActiveTab] = useState<'my_kyc' | 'requirements' | 'documents' | 'history'>('my_kyc');
  const [selectedDocumentType, setSelectedDocumentType] = useState<string>('');
  const [uploadedFiles, setUploadedFiles] = useState<File[]>([]);
  const [formData, setFormData] = useState<Partial<PersonalInfo>>({});
  const [showPersonalInfo, setShowPersonalInfo] = useState(false);

  // Fetch user's KYC verification
  const { data: kycVerification, isLoading: kycLoading } = useQuery({
    queryKey: ['kyc-verification'],
    queryFn: async () => {
      const response = await apiService.get('/kyc/verification');
      return response.data;
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  // Fetch KYC requirements
  const { data: kycRequirements } = useQuery({
    queryKey: ['kyc-requirements'],
    queryFn: async () => {
      const response = await apiService.get('/kyc/requirements');
      return response.data;
    },
  });

  // Submit KYC verification mutation
  const submitKYCMutation = useMutation({
    mutationFn: async (data: any) => {
      const response = await apiService.post('/kyc/submit', data);
      return response.data;
    },
    onSuccess: () => {
      showSuccess('KYC verification submitted successfully!');
      queryClient.invalidateQueries({ queryKey: ['kyc-verification'] });
      setShowUploadModal(false);
    },
    onError: (error: any) => {
      showError(error.response?.data?.message || 'Failed to submit KYC verification');
    }
  });

  // Upload document mutation
  const uploadDocumentMutation = useMutation({
    mutationFn: async (data: FormData) => {
      const response = await apiService.post('/kyc/upload-document', data, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      return response.data;
    },
    onSuccess: () => {
      showSuccess('Document uploaded successfully!');
      queryClient.invalidateQueries({ queryKey: ['kyc-verification'] });
    },
    onError: (error: any) => {
      showError(error.response?.data?.message || 'Failed to upload document');
    }
  });

  // Handle file upload
  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || []);
    setUploadedFiles(prev => [...prev, ...files]);
  };

  // Handle document upload
  const handleDocumentUpload = () => {
    if (uploadedFiles.length === 0 || !selectedDocumentType) {
      showError('Please select a document type and upload files');
      return;
    }

    const formData = new FormData();
    formData.append('document_type', selectedDocumentType);
    uploadedFiles.forEach((file, index) => {
      formData.append(`documents[${index}]`, file);
    });

    uploadDocumentMutation.mutate(formData);
  };

  // Handle KYC submission
  const handleKYCSubmission = () => {
    if (!formData.first_name || !formData.last_name || !formData.date_of_birth) {
      showError('Please fill in all required personal information');
      return;
    }

    submitKYCMutation.mutate({
      type: 'individual',
      level: 'basic',
      personal_info: formData,
      documents: uploadedFiles.map(file => ({
        type: selectedDocumentType,
        file_name: file.name,
        file_size: file.size
      }))
    });
  };

  // Get verification status color
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'bg-yellow-500';
      case 'approved': return 'bg-green-500';
      case 'rejected': return 'bg-red-500';
      case 'expired': return 'bg-gray-500';
      case 'under_review': return 'bg-blue-500';
      default: return 'bg-gray-500';
    }
  };

  // Get verification status display
  const getStatusDisplay = (status: string) => {
    switch (status) {
      case 'pending': return 'Pending';
      case 'approved': return 'Approved';
      case 'rejected': return 'Rejected';
      case 'expired': return 'Expired';
      case 'under_review': return 'Under Review';
      default: return status;
    }
  };

  // Get verification type display
  const getTypeDisplay = (type: string) => {
    switch (type) {
      case 'individual': return 'Individual';
      case 'business': return 'Business';
      case 'seller': return 'Seller';
      case 'staker': return 'Staker';
      default: return type;
    }
  };

  // Get verification level display
  const getLevelDisplay = (level: string) => {
    switch (level) {
      case 'basic': return 'Basic';
      case 'intermediate': return 'Intermediate';
      case 'advanced': return 'Advanced';
      case 'premium': return 'Premium';
      default: return level;
    }
  };

  // Get document type display
  const getDocumentTypeDisplay = (type: string) => {
    switch (type) {
      case 'passport': return 'Passport';
      case 'national_id': return 'National ID';
      case 'drivers_license': return 'Driver\'s License';
      case 'utility_bill': return 'Utility Bill';
      case 'bank_statement': return 'Bank Statement';
      case 'business_license': return 'Business License';
      case 'tax_certificate': return 'Tax Certificate';
      default: return type;
    }
  };

  // Check if user can stake
  const canStake = () => {
    if (!kycVerification) return false;
    if (kycVerification.status !== 'approved') return false;
    
    const age = new Date().getFullYear() - new Date(kycVerification.personal_info.date_of_birth).getFullYear();
    return age >= 18;
  };

  // Check if user can sell
  const canSell = () => {
    if (!kycVerification) return false;
    return kycVerification.status === 'approved' && kycVerification.type === 'seller';
  };

  if (kycLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <PremiumLoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="text-center">
        <div className="flex items-center justify-center mb-4">
          <div className="relative">
            <ShieldCheckSolidIcon className="w-12 h-12 text-oneshot-primary" />
            <KeySolidIcon className="w-6 h-6 text-blue-500 absolute -top-1 -right-1" />
          </div>
        </div>
        <h1 className="text-3xl font-bold text-oneshot-text mb-2">
          KYC Verification
        </h1>
        <p className="text-oneshot-text-muted">
          Verify your identity to access premium features
        </p>
      </div>

      {/* Status Overview */}
      {kycVerification && (
        <PremiumCard className="p-6 bg-gradient-to-r from-blue-500/10 to-green-500/10 border-blue-500/20">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="w-16 h-16 bg-blue-500/20 rounded-full flex items-center justify-center">
                <ShieldCheckSolidIcon className="w-8 h-8 text-blue-500" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-oneshot-text">
                  {getStatusDisplay(kycVerification.status)}
                </h3>
                <p className="text-oneshot-text-muted">
                  {getTypeDisplay(kycVerification.type)} • {getLevelDisplay(kycVerification.level)}
                </p>
              </div>
            </div>
            
            <div className="text-right">
              <PremiumBadge 
                variant="secondary"
                className={getStatusColor(kycVerification.status)}
              >
                {getStatusDisplay(kycVerification.status)}
              </PremiumBadge>
            </div>
          </div>
          
          {/* Verification Benefits */}
          <div className="mt-4 grid grid-cols-2 gap-4">
            <div className="flex items-center space-x-2">
              {canStake() ? (
                <CheckCircleSolidIcon className="w-5 h-5 text-green-500" />
              ) : (
                <XCircleSolidIcon className="w-5 h-5 text-red-500" />
              )}
              <span className="text-sm text-oneshot-text">Can Stake (18+)</span>
            </div>
            <div className="flex items-center space-x-2">
              {canSell() ? (
                <CheckCircleSolidIcon className="w-5 h-5 text-green-500" />
              ) : (
                <XCircleSolidIcon className="w-5 h-5 text-red-500" />
              )}
              <span className="text-sm text-oneshot-text">Can Sell Coins</span>
            </div>
          </div>
        </PremiumCard>
      )}

      {/* Action Bar */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center space-y-4 sm:space-y-0">
        <div className="flex space-x-2">
          <AnimatedButton
            variant={activeTab === 'my_kyc' ? 'primary' : 'outline'}
            onClick={() => setActiveTab('my_kyc')}
            size="sm"
          >
            My KYC
          </AnimatedButton>
          <AnimatedButton
            variant={activeTab === 'requirements' ? 'primary' : 'outline'}
            onClick={() => setActiveTab('requirements')}
            size="sm"
          >
            Requirements
          </AnimatedButton>
          <AnimatedButton
            variant={activeTab === 'documents' ? 'primary' : 'outline'}
            onClick={() => setActiveTab('documents')}
            size="sm"
          >
            Documents
          </AnimatedButton>
          <AnimatedButton
            variant={activeTab === 'history' ? 'primary' : 'outline'}
            onClick={() => setActiveTab('history')}
            size="sm"
          >
            History
          </AnimatedButton>
        </div>

        {(!kycVerification || kycVerification.status === 'rejected') && (
          <AnimatedButton
            variant="primary"
            onClick={() => setShowUploadModal(true)}
            className="flex items-center space-x-2"
          >
            <UploadIcon className="w-4 h-4" />
            <span>Start Verification</span>
          </AnimatedButton>
        )}
      </div>

      {/* Tab Content */}
      {activeTab === 'my_kyc' && (
        <div className="space-y-6">
          {kycVerification ? (
            <PremiumCard className="p-6">
              <div className="space-y-6">
                {/* Verification Details */}
                <div>
                  <h3 className="text-lg font-semibold text-oneshot-text mb-4">
                    Verification Details
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="text-sm text-oneshot-text-muted">Status</label>
                      <div className="flex items-center space-x-2">
                        <PremiumBadge 
                          variant="secondary"
                          className={getStatusColor(kycVerification.status)}
                        >
                          {getStatusDisplay(kycVerification.status)}
                        </PremiumBadge>
                      </div>
                    </div>
                    <div>
                      <label className="text-sm text-oneshot-text-muted">Type</label>
                      <p className="text-oneshot-text">{getTypeDisplay(kycVerification.type)}</p>
                    </div>
                    <div>
                      <label className="text-sm text-oneshot-text-muted">Level</label>
                      <p className="text-oneshot-text">{getLevelDisplay(kycVerification.level)}</p>
                    </div>
                    <div>
                      <label className="text-sm text-oneshot-text-muted">Verification Date</label>
                      <p className="text-oneshot-text">
                        {new Date(kycVerification.verification_date).toLocaleDateString()}
                      </p>
                    </div>
                    <div>
                      <label className="text-sm text-oneshot-text-muted">Expiry Date</label>
                      <p className="text-oneshot-text">
                        {new Date(kycVerification.expiry_date).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Personal Information */}
                <div>
                  <h3 className="text-lg font-semibold text-oneshot-text mb-4">
                    Personal Information
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="text-sm text-oneshot-text-muted">Full Name</label>
                      <p className="text-oneshot-text">
                        {kycVerification.personal_info.first_name} {kycVerification.personal_info.last_name}
                      </p>
                    </div>
                    <div>
                      <label className="text-sm text-oneshot-text-muted">Date of Birth</label>
                      <p className="text-oneshot-text">
                        {new Date(kycVerification.personal_info.date_of_birth).toLocaleDateString()}
                      </p>
                    </div>
                    <div>
                      <label className="text-sm text-oneshot-text-muted">Nationality</label>
                      <p className="text-oneshot-text">{kycVerification.personal_info.nationality}</p>
                    </div>
                    <div>
                      <label className="text-sm text-oneshot-text-muted">Phone Number</label>
                      <p className="text-oneshot-text">{kycVerification.personal_info.phone_number}</p>
                    </div>
                  </div>
                </div>

                {/* Documents */}
                <div>
                  <h3 className="text-lg font-semibold text-oneshot-text mb-4">
                    Submitted Documents
                  </h3>
                  <div className="space-y-3">
                    {kycVerification.documents.map((doc) => (
                      <div key={doc.id} className="flex items-center justify-between p-3 bg-oneshot-card rounded">
                        <div className="flex items-center space-x-3">
                          <DocumentTextIcon className="w-5 h-5 text-oneshot-text-muted" />
                          <div>
                            <p className="text-oneshot-text font-medium">
                              {getDocumentTypeDisplay(doc.type)}
                            </p>
                            <p className="text-sm text-oneshot-text-muted">
                              {doc.file_name}
                            </p>
                          </div>
                        </div>
                        <PremiumBadge 
                          variant="secondary"
                          className={getStatusColor(doc.status)}
                        >
                          {getStatusDisplay(doc.status)}
                        </PremiumBadge>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Rejection Reason */}
                {kycVerification.status === 'rejected' && kycVerification.rejection_reason && (
                  <div className="p-4 bg-red-500/10 border border-red-500/20 rounded">
                    <div className="flex items-center space-x-2 mb-2">
                      <ExclamationTriangleSolidIcon className="w-5 h-5 text-red-500" />
                      <h4 className="font-semibold text-red-500">Rejection Reason</h4>
                    </div>
                    <p className="text-red-500">{kycVerification.rejection_reason}</p>
                  </div>
                )}
              </div>
            </PremiumCard>
          ) : (
            <div className="text-center py-12">
              <ShieldCheckIcon className="w-16 h-16 text-oneshot-text-muted mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-oneshot-text mb-2">
                No KYC Verification
              </h3>
              <p className="text-oneshot-text-muted mb-4">
                Complete KYC verification to access premium features
              </p>
              <AnimatedButton
                variant="primary"
                onClick={() => setShowUploadModal(true)}
              >
                Start Verification
              </AnimatedButton>
            </div>
          )}
        </div>
      )}

      {activeTab === 'requirements' && (
        <div className="space-y-6">
          <PremiumCard className="p-6">
            <h3 className="text-lg font-semibold text-oneshot-text mb-4">
              KYC Requirements
            </h3>
            <div className="space-y-4">
              {kycRequirements?.map((requirement: KYCRequirement) => (
                <div key={requirement.type} className="p-4 bg-oneshot-card rounded">
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="font-semibold text-oneshot-text">
                      {getTypeDisplay(requirement.type)}
                    </h4>
                    <PremiumBadge variant="outline">
                      {requirement.required ? 'Required' : 'Optional'}
                    </PremiumBadge>
                  </div>
                  <p className="text-oneshot-text-muted mb-3">
                    {requirement.description}
                  </p>
                  <div className="space-y-2">
                    <h5 className="font-medium text-oneshot-text">Required Documents:</h5>
                    <ul className="list-disc list-inside space-y-1">
                      {requirement.documents.map((doc) => (
                        <li key={doc} className="text-sm text-oneshot-text-muted">
                          {getDocumentTypeDisplay(doc)}
                        </li>
                      ))}
                    </ul>
                  </div>
                  {requirement.age_requirement && (
                    <div className="mt-2">
                      <span className="text-sm text-oneshot-text-muted">
                        Age Requirement: {requirement.age_requirement}+ years
                      </span>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </PremiumCard>
        </div>
      )}

      {/* Upload Modal */}
      <PremiumModal
        isOpen={showUploadModal}
        onClose={() => setShowUploadModal(false)}
        title="KYC Verification"
        size="lg"
      >
        <div className="space-y-6">
          {/* Personal Information Form */}
          <div>
            <h3 className="text-lg font-semibold text-oneshot-text mb-4">
              Personal Information
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-oneshot-text mb-1">
                  First Name *
                </label>
                <input
                  type="text"
                  value={formData.first_name || ''}
                  onChange={(e) => setFormData(prev => ({ ...prev, first_name: e.target.value }))}
                  className="w-full px-3 py-2 bg-oneshot-card border border-oneshot-border rounded text-oneshot-text"
                  placeholder="Enter first name"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-oneshot-text mb-1">
                  Last Name *
                </label>
                <input
                  type="text"
                  value={formData.last_name || ''}
                  onChange={(e) => setFormData(prev => ({ ...prev, last_name: e.target.value }))}
                  className="w-full px-3 py-2 bg-oneshot-card border border-oneshot-border rounded text-oneshot-text"
                  placeholder="Enter last name"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-oneshot-text mb-1">
                  Date of Birth *
                </label>
                <input
                  type="date"
                  value={formData.date_of_birth || ''}
                  onChange={(e) => setFormData(prev => ({ ...prev, date_of_birth: e.target.value }))}
                  className="w-full px-3 py-2 bg-oneshot-card border border-oneshot-border rounded text-oneshot-text"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-oneshot-text mb-1">
                  Nationality *
                </label>
                <input
                  type="text"
                  value={formData.nationality || ''}
                  onChange={(e) => setFormData(prev => ({ ...prev, nationality: e.target.value }))}
                  className="w-full px-3 py-2 bg-oneshot-card border border-oneshot-border rounded text-oneshot-text"
                  placeholder="Enter nationality"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-oneshot-text mb-1">
                  Phone Number *
                </label>
                <input
                  type="tel"
                  value={formData.phone_number || ''}
                  onChange={(e) => setFormData(prev => ({ ...prev, phone_number: e.target.value }))}
                  className="w-full px-3 py-2 bg-oneshot-card border border-oneshot-border rounded text-oneshot-text"
                  placeholder="Enter phone number"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-oneshot-text mb-1">
                  Email *
                </label>
                <input
                  type="email"
                  value={formData.email || ''}
                  onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                  className="w-full px-3 py-2 bg-oneshot-card border border-oneshot-border rounded text-oneshot-text"
                  placeholder="Enter email"
                />
              </div>
            </div>
          </div>

          {/* Document Upload */}
          <div>
            <h3 className="text-lg font-semibold text-oneshot-text mb-4">
              Document Upload
            </h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-oneshot-text mb-1">
                  Document Type *
                </label>
                <select
                  value={selectedDocumentType}
                  onChange={(e) => setSelectedDocumentType(e.target.value)}
                  className="w-full px-3 py-2 bg-oneshot-card border border-oneshot-border rounded text-oneshot-text"
                >
                  <option value="">Select document type</option>
                  <option value="passport">Passport</option>
                  <option value="national_id">National ID</option>
                  <option value="drivers_license">Driver's License</option>
                  <option value="utility_bill">Utility Bill</option>
                  <option value="bank_statement">Bank Statement</option>
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-oneshot-text mb-1">
                  Upload Documents *
                </label>
                <div className="border-2 border-dashed border-oneshot-border rounded-lg p-6 text-center">
                  <input
                    type="file"
                    multiple
                    accept="image/*,.pdf"
                    onChange={handleFileUpload}
                    className="hidden"
                    id="file-upload"
                  />
                  <label htmlFor="file-upload" className="cursor-pointer">
                    <UploadIcon className="w-8 h-8 text-oneshot-text-muted mx-auto mb-2" />
                    <p className="text-oneshot-text-muted">
                      Click to upload or drag and drop
                    </p>
                    <p className="text-sm text-oneshot-text-muted">
                      PNG, JPG, PDF up to 10MB
                    </p>
                  </label>
                </div>
              </div>

              {/* Uploaded Files */}
              {uploadedFiles.length > 0 && (
                <div>
                  <h4 className="font-medium text-oneshot-text mb-2">Uploaded Files:</h4>
                  <div className="space-y-2">
                    {uploadedFiles.map((file, index) => (
                      <div key={index} className="flex items-center justify-between p-2 bg-oneshot-card rounded">
                        <span className="text-oneshot-text">{file.name}</span>
                        <button
                          onClick={() => setUploadedFiles(prev => prev.filter((_, i) => i !== index))}
                          className="text-red-500 hover:text-red-700"
                        >
                          <TrashIcon className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex space-x-3">
            <AnimatedButton
              variant="outline"
              onClick={() => setShowUploadModal(false)}
              className="flex-1"
            >
              Cancel
            </AnimatedButton>
            <AnimatedButton
              variant="primary"
              onClick={handleKYCSubmission}
              disabled={submitKYCMutation.isPending}
              className="flex-1"
            >
              {submitKYCMutation.isPending ? (
                <PremiumLoadingSpinner size="sm" />
              ) : (
                'Submit Verification'
              )}
            </AnimatedButton>
          </div>
        </div>
      </PremiumModal>
    </div>
  );
};

export default KYCVerificationSystem;
