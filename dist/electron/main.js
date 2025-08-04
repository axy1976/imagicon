"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const electron_1 = require("electron");
const electron_serve_1 = __importDefault(require("electron-serve"));
const path_1 = __importDefault(require("path"));
const sharp_1 = __importDefault(require("sharp"));
const fs_1 = __importDefault(require("fs"));
const uuid_1 = require("uuid");
const loadURL = (0, electron_serve_1.default)({ directory: 'dist/next' });
function createWindow() {
    const mainWindow = new electron_1.BrowserWindow({
        width: 1200,
        height: 800,
        minWidth: 800,
        minHeight: 600,
        webPreferences: {
            contextIsolation: true,
            nodeIntegration: false,
            preload: path_1.default.join(__dirname, 'preload.js'),
        },
    });
    if (electron_1.app.isPackaged) {
        loadURL(mainWindow);
    }
    else {
        mainWindow.loadURL('http://localhost:2901');
        mainWindow.webContents.openDevTools();
    }
}
electron_1.app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') {
        electron_1.app.quit();
    }
});
electron_1.app.on('activate', () => {
    if (electron_1.BrowserWindow.getAllWindows().length === 0) {
        createWindow();
    }
});
electron_1.app.on('ready', () => {
    createWindow();
    // Setup IPC handlers
    setupIpcHandlers();
});
// IPC Handlers
function setupIpcHandlers() {
    // Handle file selection
    electron_1.ipcMain.handle('select-files', async () => {
        const result = await electron_1.dialog.showOpenDialog({
            properties: ['openFile', 'multiSelections'],
            filters: [
                {
                    name: 'Images',
                    extensions: ['jpg', 'jpeg', 'png', 'webp', 'tiff', 'tif', 'gif', 'svg', 'avif']
                },
                { name: 'All Files', extensions: ['*'] }
            ]
        });
        return result.canceled ? [] : result.filePaths;
    });
    // Handle folder selection
    electron_1.ipcMain.handle('select-folder', async () => {
        const result = await electron_1.dialog.showOpenDialog({
            properties: ['openDirectory']
        });
        return result.canceled ? '' : result.filePaths[0];
    });
    // Handle opening files
    electron_1.ipcMain.handle('open-file', async (event, filePath) => {
        electron_1.shell.showItemInFolder(filePath);
    });
    // Handle opening folders
    electron_1.ipcMain.handle('open-folder', async (event, folderPath) => {
        electron_1.shell.openPath(folderPath);
    });
    // Handle image info
    electron_1.ipcMain.handle('get-image-info', async (event, imagePath) => {
        try {
            const metadata = await (0, sharp_1.default)(imagePath).metadata();
            const stats = fs_1.default.statSync(imagePath);
            return {
                success: true,
                metadata: {
                    width: metadata.width,
                    height: metadata.height,
                    format: metadata.format,
                    size: stats.size,
                    channels: metadata.channels,
                    hasAlpha: metadata.hasAlpha,
                    density: metadata.density
                }
            };
        }
        catch (error) {
            return {
                success: false,
                error: error instanceof Error ? error.message : 'Failed to read image info'
            };
        }
    });
    // Handle single image conversion
    electron_1.ipcMain.handle('convert-image', async (event, inputPath, outputFormat, options) => {
        try {
            const { quality = 80, width, height, maintainAspectRatio = true } = options;
            // Get original file size
            const originalStats = fs_1.default.statSync(inputPath);
            const originalSize = originalStats.size;
            // Generate output path
            const inputDir = path_1.default.dirname(inputPath);
            const inputName = path_1.default.basename(inputPath, path_1.default.extname(inputPath));
            const outputPath = path_1.default.join(inputDir, `${inputName}_converted_${(0, uuid_1.v4)().slice(0, 8)}.${outputFormat}`);
            let sharpInstance = (0, sharp_1.default)(inputPath);
            // Resize if dimensions provided
            if (width || height) {
                sharpInstance = sharpInstance.resize(width, height, {
                    fit: maintainAspectRatio ? 'inside' : 'fill',
                    withoutEnlargement: true
                });
            }
            // Convert based on format
            switch (outputFormat) {
                case 'webp':
                    sharpInstance = sharpInstance.webp({ quality });
                    break;
                case 'jpeg':
                    sharpInstance = sharpInstance.jpeg({ quality });
                    break;
                case 'png':
                    sharpInstance = sharpInstance.png({
                        quality,
                        compressionLevel: Math.floor((100 - quality) / 10)
                    });
                    break;
                case 'avif':
                    sharpInstance = sharpInstance.avif({ quality });
                    break;
                case 'tiff':
                    sharpInstance = sharpInstance.tiff({ quality });
                    break;
            }
            // Save the converted image
            await sharpInstance.toFile(outputPath);
            // Get new file size
            const newStats = fs_1.default.statSync(outputPath);
            const newSize = newStats.size;
            const compressionRatio = ((originalSize - newSize) / originalSize) * 100;
            return {
                success: true,
                outputPath,
                originalSize,
                newSize,
                compressionRatio: Math.round(compressionRatio * 100) / 100
            };
        }
        catch (error) {
            return {
                success: false,
                error: error instanceof Error ? error.message : 'Unknown error occurred'
            };
        }
    });
    // Handle batch conversion
    electron_1.ipcMain.handle('batch-convert', async (event, inputPaths, outputFormat, options) => {
        const results = [];
        for (const inputPath of inputPaths) {
            try {
                const { quality = 80, width, height, maintainAspectRatio = true } = options;
                // Get original file size
                const originalStats = fs_1.default.statSync(inputPath);
                const originalSize = originalStats.size;
                // Generate output path
                const inputDir = path_1.default.dirname(inputPath);
                const inputName = path_1.default.basename(inputPath, path_1.default.extname(inputPath));
                const outputPath = path_1.default.join(inputDir, `${inputName}_converted_${(0, uuid_1.v4)().slice(0, 8)}.${outputFormat}`);
                let sharpInstance = (0, sharp_1.default)(inputPath);
                // Resize if dimensions provided
                if (width || height) {
                    sharpInstance = sharpInstance.resize(width, height, {
                        fit: maintainAspectRatio ? 'inside' : 'fill',
                        withoutEnlargement: true
                    });
                }
                // Convert based on format
                switch (outputFormat) {
                    case 'webp':
                        sharpInstance = sharpInstance.webp({ quality });
                        break;
                    case 'jpeg':
                        sharpInstance = sharpInstance.jpeg({ quality });
                        break;
                    case 'png':
                        sharpInstance = sharpInstance.png({
                            quality,
                            compressionLevel: Math.floor((100 - quality) / 10)
                        });
                        break;
                    case 'avif':
                        sharpInstance = sharpInstance.avif({ quality });
                        break;
                    case 'tiff':
                        sharpInstance = sharpInstance.tiff({ quality });
                        break;
                }
                // Save the converted image
                await sharpInstance.toFile(outputPath);
                // Get new file size
                const newStats = fs_1.default.statSync(outputPath);
                const newSize = newStats.size;
                const compressionRatio = ((originalSize - newSize) / originalSize) * 100;
                results.push({
                    success: true,
                    inputPath,
                    outputPath,
                    originalSize,
                    newSize,
                    compressionRatio: Math.round(compressionRatio * 100) / 100
                });
            }
            catch (error) {
                results.push({
                    success: false,
                    inputPath,
                    error: error instanceof Error ? error.message : 'Unknown error occurred'
                });
            }
        }
        return results;
    });
}
//# sourceMappingURL=main.js.map