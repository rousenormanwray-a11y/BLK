// File Upload Service for ONESHOT
// Handles profile pictures, venue photos, and other file uploads

interface UploadConfig {
  maxFileSize: number; // in bytes
  allowedTypes: string[];
  quality?: number; // for image compression
  resize?: {
    width: number;
    height: number;
  };
}

interface UploadProgress {
  loaded: number;
  total: number;
  percentage: number;
}

interface UploadResult {
  success: boolean;
  url?: string;
  filename?: string;
  error?: string;
}

class FileUploadService {
  private static instance: FileUploadService;
  private config: UploadConfig;

  constructor() {
    this.config = {
      maxFileSize: 5 * 1024 * 1024, // 5MB
      allowedTypes: ['image/jpeg', 'image/png', 'image/webp', 'image/gif'],
      quality: 0.8,
      resize: {
        width: 800,
        height: 600,
      },
    };
  }

  public static getInstance(): FileUploadService {
    if (!FileUploadService.instance) {
      FileUploadService.instance = new FileUploadService();
    }
    return FileUploadService.instance;
  }

  public async uploadProfilePicture(
    file: File,
    onProgress?: (progress: UploadProgress) => void
  ): Promise<UploadResult> {
    return this.uploadFile(file, 'profile-pictures', onProgress);
  }

  public async uploadVenuePhoto(
    file: File,
    venueId: string,
    onProgress?: (progress: UploadProgress) => void
  ): Promise<UploadResult> {
    return this.uploadFile(file, `venues/${venueId}/photos`, onProgress);
  }

  public async uploadPostImage(
    file: File,
    onProgress?: (progress: UploadProgress) => void
  ): Promise<UploadResult> {
    return this.uploadFile(file, 'post-images', onProgress);
  }

  public async uploadDocument(
    file: File,
    onProgress?: (progress: UploadProgress) => void
  ): Promise<UploadResult> {
    const documentConfig = {
      ...this.config,
      allowedTypes: [
        'image/jpeg',
        'image/png',
        'image/webp',
        'image/gif',
        'application/pdf',
        'application/msword',
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      ],
      maxFileSize: 10 * 1024 * 1024, // 10MB for documents
    };

    return this.uploadFile(file, 'documents', onProgress, documentConfig);
  }

  private async uploadFile(
    file: File,
    path: string,
    onProgress?: (progress: UploadProgress) => void,
    customConfig?: UploadConfig
  ): Promise<UploadResult> {
    const config = customConfig || this.config;

    // Validate file
    const validation = this.validateFile(file, config);
    if (!validation.valid) {
      return {
        success: false,
        error: validation.error,
      };
    }

    try {
      // Process file (compress/resize if image)
      const processedFile = await this.processFile(file, config);

      // Create form data
      const formData = new FormData();
      formData.append('file', processedFile);
      formData.append('path', path);

      // Get auth token
      const token = localStorage.getItem('auth_token');
      if (!token) {
        return {
          success: false,
          error: 'Authentication required',
        };
      }

      // Upload file
      const response = await this.uploadWithProgress(
        '/upload',
        formData,
        token,
        onProgress
      );

      if (response.success) {
        return {
          success: true,
          url: response.data.url,
          filename: response.data.filename,
        };
      } else {
        return {
          success: false,
          error: response.message || 'Upload failed',
        };
      }
    } catch (error) {
      console.error('File upload error:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Upload failed',
      };
    }
  }

  private validateFile(file: File, config: UploadConfig): { valid: boolean; error?: string } {
    // Check file size
    if (file.size > config.maxFileSize) {
      return {
        valid: false,
        error: `File size must be less than ${this.formatFileSize(config.maxFileSize)}`,
      };
    }

    // Check file type
    if (!config.allowedTypes.includes(file.type)) {
      return {
        valid: false,
        error: `File type not allowed. Allowed types: ${config.allowedTypes.join(', ')}`,
      };
    }

    return { valid: true };
  }

  private async processFile(file: File, config: UploadConfig): Promise<File> {
    // If it's an image and we have resize/quality settings, process it
    if (file.type.startsWith('image/') && (config.resize || config.quality)) {
      return this.compressImage(file, config);
    }

    return file;
  }

  private async compressImage(file: File, config: UploadConfig): Promise<File> {
    return new Promise((resolve, reject) => {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      const img = new Image();

      img.onload = () => {
        try {
          // Calculate new dimensions
          let { width, height } = config.resize || { width: img.width, height: img.height };
          
          // Maintain aspect ratio
          const aspectRatio = img.width / img.height;
          if (width / height > aspectRatio) {
            width = height * aspectRatio;
          } else {
            height = width / aspectRatio;
          }

          // Set canvas dimensions
          canvas.width = width;
          canvas.height = height;

          // Draw and compress
          ctx?.drawImage(img, 0, 0, width, height);
          
          canvas.toBlob(
            (blob) => {
              if (blob) {
                const compressedFile = new File([blob], file.name, {
                  type: file.type,
                  lastModified: Date.now(),
                });
                resolve(compressedFile);
              } else {
                reject(new Error('Failed to compress image'));
              }
            },
            file.type,
            config.quality || 0.8
          );
        } catch (error) {
          reject(error);
        }
      };

      img.onerror = () => reject(new Error('Failed to load image'));
      img.src = URL.createObjectURL(file);
    });
  }

  private async uploadWithProgress(
    endpoint: string,
    formData: FormData,
    token: string,
    onProgress?: (progress: UploadProgress) => void
  ): Promise<any> {
    return new Promise((resolve, reject) => {
      const xhr = new XMLHttpRequest();

      xhr.upload.addEventListener('progress', (event) => {
        if (event.lengthComputable && onProgress) {
          const progress: UploadProgress = {
            loaded: event.loaded,
            total: event.total,
            percentage: Math.round((event.loaded / event.total) * 100),
          };
          onProgress(progress);
        }
      });

      xhr.addEventListener('load', () => {
        if (xhr.status >= 200 && xhr.status < 300) {
          try {
            const response = JSON.parse(xhr.responseText);
            resolve(response);
          } catch (error) {
            reject(new Error('Invalid response format'));
          }
        } else {
          reject(new Error(`Upload failed with status: ${xhr.status}`));
        }
      });

      xhr.addEventListener('error', () => {
        reject(new Error('Upload failed'));
      });

      xhr.addEventListener('abort', () => {
        reject(new Error('Upload cancelled'));
      });

      xhr.open('POST', `${process.env.REACT_APP_API_URL || 'http://localhost:8000/api'}${endpoint}`);
      xhr.setRequestHeader('Authorization', `Bearer ${token}`);
      xhr.send(formData);
    });
  }

  private formatFileSize(bytes: number): string {
    if (bytes === 0) return '0 Bytes';

    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));

    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  }

  // Utility methods
  public getFilePreview(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
      if (file.type.startsWith('image/')) {
        const reader = new FileReader();
        reader.onload = (e) => resolve(e.target?.result as string);
        reader.onerror = () => reject(new Error('Failed to read file'));
        reader.readAsDataURL(file);
      } else {
        reject(new Error('File is not an image'));
      }
    });
  }

  public validateImageDimensions(file: File, minWidth: number, minHeight: number): Promise<boolean> {
    return new Promise((resolve) => {
      if (!file.type.startsWith('image/')) {
        resolve(false);
        return;
      }

      const img = new Image();
      img.onload = () => {
        resolve(img.width >= minWidth && img.height >= minHeight);
      };
      img.onerror = () => resolve(false);
      img.src = URL.createObjectURL(file);
    });
  }

  public getFileInfo(file: File): {
    name: string;
    size: string;
    type: string;
    lastModified: Date;
  } {
    return {
      name: file.name,
      size: this.formatFileSize(file.size),
      type: file.type,
      lastModified: new Date(file.lastModified),
    };
  }
}

// Create and export singleton instance
export const fileUploadService = FileUploadService.getInstance();

// Export types
export type { UploadConfig, UploadProgress, UploadResult };
