import { contextBridge, ipcRenderer } from 'electron';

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

export interface BatchConversionResult extends ConversionResult {
  inputPath: string;
}

const imageConverter = {
  // Convert image to different formats
  convertImage: async (
    inputPath: string,
    outputFormat: 'webp' | 'jpeg' | 'png' | 'avif' | 'tiff',
    options: ConversionOptions = {}
  ): Promise<ConversionResult> => {
    return ipcRenderer.invoke('convert-image', inputPath, outputFormat, options);
  },

  // Get image metadata
  getImageInfo: async (imagePath: string) => {
    return ipcRenderer.invoke('get-image-info', imagePath);
  },

  // Batch convert multiple images
  batchConvert: async (
    inputPaths: string[],
    outputFormat: 'webp' | 'jpeg' | 'png' | 'avif' | 'tiff',
    options: ConversionOptions = {}
  ): Promise<BatchConversionResult[]> => {
    return ipcRenderer.invoke('batch-convert', inputPaths, outputFormat, options);
  },

  // Get supported formats
  getSupportedFormats: () => {
    return {
      input: ['jpeg', 'jpg', 'png', 'webp', 'tiff', 'tif', 'gif', 'svg', 'avif'],
      output: ['webp', 'jpeg', 'png', 'avif', 'tiff']
    };
  },

  // File system operations
  selectFiles: async (): Promise<string[]> => {
    return ipcRenderer.invoke('select-files');
  },

  selectFolder: async (): Promise<string> => {
    return ipcRenderer.invoke('select-folder');
  },

  openFile: (filePath: string) => {
    ipcRenderer.invoke('open-file', filePath);
  },

  openFolder: (folderPath: string) => {
    ipcRenderer.invoke('open-folder', folderPath);
  }
};

// Expose the API to the renderer process
contextBridge.exposeInMainWorld('imageConverter', imageConverter);
