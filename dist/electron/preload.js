"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const electron_1 = require("electron");
const imageConverter = {
    // Convert image to different formats
    convertImage: async (inputPath, outputFormat, options = {}) => {
        return electron_1.ipcRenderer.invoke('convert-image', inputPath, outputFormat, options);
    },
    // Get image metadata
    getImageInfo: async (imagePath) => {
        return electron_1.ipcRenderer.invoke('get-image-info', imagePath);
    },
    // Batch convert multiple images
    batchConvert: async (inputPaths, outputFormat, options = {}) => {
        return electron_1.ipcRenderer.invoke('batch-convert', inputPaths, outputFormat, options);
    },
    // Get supported formats
    getSupportedFormats: () => {
        return {
            input: ['jpeg', 'jpg', 'png', 'webp', 'tiff', 'tif', 'gif', 'svg', 'avif'],
            output: ['webp', 'jpeg', 'png', 'avif', 'tiff']
        };
    },
    // File system operations
    selectFiles: async () => {
        return electron_1.ipcRenderer.invoke('select-files');
    },
    selectFolder: async () => {
        return electron_1.ipcRenderer.invoke('select-folder');
    },
    openFile: (filePath) => {
        electron_1.ipcRenderer.invoke('open-file', filePath);
    },
    openFolder: (folderPath) => {
        electron_1.ipcRenderer.invoke('open-folder', folderPath);
    }
};
// Expose the API to the renderer process
electron_1.contextBridge.exposeInMainWorld('imageConverter', imageConverter);
//# sourceMappingURL=preload.js.map