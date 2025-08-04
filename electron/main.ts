import { app, BrowserWindow, ipcMain, dialog, shell } from 'electron';
import serve from 'electron-serve';
import path from 'path';
import sharp from 'sharp';
import fs from 'fs';
import { v4 as uuidv4 } from 'uuid';

const loadURL = serve({ directory: 'dist/next' });

function createWindow() {
  const mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    minWidth: 800,
    minHeight: 600,
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
      preload: path.join(__dirname, 'preload.js'),
    },
  });

  if (app.isPackaged) {
    loadURL(mainWindow);
  } else {
    mainWindow.loadURL('http://localhost:2901');
    mainWindow.webContents.openDevTools();
  }
}

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow();
  }
});

app.on('ready', () => {
  createWindow();
  
  // Setup IPC handlers
  setupIpcHandlers();
});

// IPC Handlers
function setupIpcHandlers() {
  // Handle file selection
  ipcMain.handle('select-files', async () => {
    const result = await dialog.showOpenDialog({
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
  ipcMain.handle('select-folder', async () => {
    const result = await dialog.showOpenDialog({
      properties: ['openDirectory']
    });
    
    return result.canceled ? '' : result.filePaths[0];
  });
  
  // Handle opening files
  ipcMain.handle('open-file', async (event, filePath: string) => {
    shell.showItemInFolder(filePath);
  });
  
  // Handle opening folders
  ipcMain.handle('open-folder', async (event, folderPath: string) => {
    shell.openPath(folderPath);
  });

  // Handle image info
  ipcMain.handle('get-image-info', async (event, imagePath: string) => {
    try {
      const metadata = await sharp(imagePath).metadata();
      const stats = fs.statSync(imagePath);
      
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
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to read image info'
      };
    }
  });

  // Handle single image conversion
  ipcMain.handle('convert-image', async (event, inputPath: string, outputFormat: string, options: any) => {
    try {
      const { quality = 80, width, height, maintainAspectRatio = true } = options;
      
      // Get original file size
      const originalStats = fs.statSync(inputPath);
      const originalSize = originalStats.size;
      
      // Generate output path
      const inputDir = path.dirname(inputPath);
      const inputName = path.basename(inputPath, path.extname(inputPath));
      const outputPath = path.join(inputDir, `${inputName}_converted_${uuidv4().slice(0, 8)}.${outputFormat}`);
      
      let sharpInstance = sharp(inputPath);
      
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
      const newStats = fs.statSync(outputPath);
      const newSize = newStats.size;
      
      const compressionRatio = ((originalSize - newSize) / originalSize) * 100;
      
      return {
        success: true,
        outputPath,
        originalSize,
        newSize,
        compressionRatio: Math.round(compressionRatio * 100) / 100
      };
      
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error occurred'
      };
    }
  });

  // Handle batch conversion
  ipcMain.handle('batch-convert', async (event, inputPaths: string[], outputFormat: string, options: any) => {
    const results = [];
    
    for (const inputPath of inputPaths) {
      try {
        const { quality = 80, width, height, maintainAspectRatio = true } = options;
        
        // Get original file size
        const originalStats = fs.statSync(inputPath);
        const originalSize = originalStats.size;
        
        // Generate output path
        const inputDir = path.dirname(inputPath);
        const inputName = path.basename(inputPath, path.extname(inputPath));
        const outputPath = path.join(inputDir, `${inputName}_converted_${uuidv4().slice(0, 8)}.${outputFormat}`);
        
        let sharpInstance = sharp(inputPath);
        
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
        const newStats = fs.statSync(outputPath);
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
        
      } catch (error) {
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
