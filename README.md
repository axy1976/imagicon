# Image Converter App

A cross-platform desktop application built with Electron.js, Next.js, TypeScript, and Tailwind CSS that converts images to various formats completely offline.

## 🚀 Features

- **Offline Image Conversion**: Convert images without internet connection
- **Multiple Format Support**: Convert to WebP, JPEG, PNG, AVIF, and TIFF
- **Batch Processing**: Convert multiple images at once
- **Quality Control**: Adjust compression quality (10-100%)
- **Aspect Ratio Preservation**: Option to maintain original aspect ratios
- **File Size Comparison**: See original vs converted file sizes with compression ratios
- **Cross-Platform**: Works on macOS, Windows, and Linux
- **Modern UI**: Clean, responsive interface built with Tailwind CSS

## 🛠 Tech Stack

- **Framework**: Electron.js + Next.js
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Image Processing**: Sharp (high-performance Node.js image processing)
- **Build System**: Electron Builder

## 📦 Installation

### Prerequisites
- Node.js 18+ and npm

### Setup
```bash
# Clone the project
cd image-converter-app

# Install dependencies
npm install

# Start development server
npm run dev
```

## 🎯 Usage

1. **Start the app**: Run `npm run dev` for development
2. **Select Images**: Click "Browse Files" to select images
3. **Choose Settings**: Adjust quality and aspect ratio options
4. **Convert**: Click the desired output format button
5. **View Results**: See conversion results and file size savings
6. **Access Files**: Click "Show in Finder" to open converted files

## 📋 Available Scripts

- `npm run dev` - Start development server (Next.js + Electron)
- `npm run build` - Build the application
- `npm run start` - Run production build
- `npm run dist` - Create distributable packages
- `npm run dist:mac` - Create macOS .dmg installer
- `npm run dist:win` - Create Windows .exe installer
- `npm run dist:linux` - Create Linux AppImage

## 🏗 Project Structure

```
image-converter-app/
├── electron/                 # Electron main and preload scripts
│   ├── main.ts              # Main Electron process
│   ├── preload.ts           # Preload script with image conversion API
│   └── tsconfig.json        # TypeScript config for Electron
├── src/                     # Next.js application
│   ├── pages/               # Next.js pages
│   ├── styles/              # Global styles
│   └── types/               # TypeScript definitions
├── package.json             # Dependencies and scripts
└── README.md               # This file
```

## 🔧 Build Configuration

The app uses Electron Builder for packaging with the following targets:
- **macOS**: DMG installer (x64 and ARM64)
- **Windows**: NSIS installer
- **Linux**: AppImage

## 📸 Supported Formats

### Input Formats
- JPEG (.jpg, .jpeg)
- PNG (.png)
- WebP (.webp)
- TIFF (.tiff, .tif)
- GIF (.gif)
- SVG (.svg)
- AVIF (.avif)

### Output Formats
- WebP (excellent compression, web-optimized)
- JPEG (universal compatibility)
- PNG (lossless, transparency support)
- AVIF (next-gen format, excellent compression)
- TIFF (high quality, professional use)

## 🎨 Key Features

### Image Processing
- **Sharp Library**: High-performance image processing
- **Quality Control**: Adjustable compression (10-100%)
- **Batch Processing**: Convert multiple files simultaneously
- **Size Optimization**: Automatic file size reduction
- **Format Conversion**: Support for modern and legacy formats

### User Interface
- **Drag & Drop**: Easy file selection
- **Progress Tracking**: Real-time conversion status
- **File Management**: Quick access to converted files
- **Responsive Design**: Works on different screen sizes
- **Dark/Light Mode**: Respects system preferences

### Cross-Platform
- **macOS**: Native .dmg installer with Apple Silicon support
- **Windows**: NSIS installer with Windows compatibility
- **Linux**: AppImage for universal Linux distribution

## 🚀 Distribution

To create distributable packages:

```bash
# Build for current platform
npm run dist

# Build for specific platforms
npm run dist:mac     # macOS DMG
npm run dist:win     # Windows NSIS
npm run dist:linux   # Linux AppImage
```

## 📝 License

MIT License - feel free to use this project for personal or commercial purposes.

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 🐛 Troubleshooting

### Common Issues

1. **Sharp installation errors**: Run `npm rebuild sharp`
2. **Electron not starting**: Ensure all dependencies are installed with `npm install`
3. **Build failures**: Clear cache with `rm -rf node_modules dist .next` then `npm install`

### Development Tips

- Use `npm run dev` for development with hot reload
- Check Electron dev tools for debugging
- Test builds before distribution
- Verify cross-platform compatibility

---

**Note**: This application works completely offline and doesn't require internet connection for image conversion. All processing is done locally on your machine for privacy and speed.
