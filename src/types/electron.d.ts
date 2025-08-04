export interface ConversionOptions {
  quality?: number;
  width?: number;
  height?: number;
  maintainAspectRatio?: boolean;
}

export interface ConversionResult {
  success: boolean;
  outputPath?: string;
  error?: string;
  originalSize?: number;
  newSize?: number;
  compressionRatio?: number;
}

export interface ImageMetadata {
  width?: number;
  height?: number;
  format?: string;
  size: number;
  channels?: number;
  hasAlpha?: boolean;
  density?: number;
}

export interface ImageInfo {
  success: boolean;
  metadata?: ImageMetadata;
  error?: string;
}

export interface BatchConversionResult extends ConversionResult {
  inputPath: string;
}

export interface SupportedFormats {
  input: string[];
  output: string[];
}

export interface ImageConverterAPI {
  convertImage: (
    inputPath: string,
    outputFormat: 'webp' | 'jpeg' | 'png' | 'avif' | 'tiff',
    options?: ConversionOptions
  ) => Promise<ConversionResult>;
  
  getImageInfo: (imagePath: string) => Promise<ImageInfo>;
  
  batchConvert: (
    inputPaths: string[],
    outputFormat: 'webp' | 'jpeg' | 'png' | 'avif' | 'tiff',
    options?: ConversionOptions
  ) => Promise<BatchConversionResult[]>;
  
  getSupportedFormats: () => SupportedFormats;
  selectFiles: () => Promise<string[]>;
  selectFolder: () => Promise<string>;
  openFile: (filePath: string) => void;
  openFolder: (folderPath: string) => void;
}

declare global {
  interface Window {
    imageConverter: ImageConverterAPI;
  }
}
