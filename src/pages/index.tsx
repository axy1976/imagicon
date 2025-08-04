import { useEffect, useState } from 'react';
import type {
  ConversionResult,
  BatchConversionResult,
  ConversionOptions,
} from '@/types/electron';

interface FileItem {
  path: string;
  name: string;
  size: string;
}

const Home = () => {
  const [selectedFiles, setSelectedFiles] = useState<FileItem[]>([]);
  const [conversionResults, setConversionResults] = useState<
    BatchConversionResult[]
  >([]);
  const [isConverting, setIsConverting] = useState(false);
  const [conversionOptions, setConversionOptions] =
    useState<ConversionOptions>({
      quality: 80,
      maintainAspectRatio: true,
    });
  const [isElectronReady, setIsElectronReady] = useState(false);

  useEffect(() => {
    // Check if we're in Electron context
    if (typeof window !== 'undefined' && window.imageConverter) {
      setIsElectronReady(true);
      console.log('Electron API available');
    } else {
      console.log('Not in Electron context');
    }
  }, []);

  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const handleSelectFiles = async () => {
    if (!isElectronReady) return;

    try {
      const filePaths = await window.imageConverter.selectFiles();
      const fileItems: FileItem[] = [];

      for (const filePath of filePaths) {
        const info = await window.imageConverter.getImageInfo(filePath);
        if (info.success && info.metadata) {
          fileItems.push({
            path: filePath,
            name: filePath.split('/').pop() || filePath,
            size: formatFileSize(info.metadata.size),
          });
        }
      }

      setSelectedFiles(fileItems);
      setConversionResults([]);
    } catch (error) {
      console.error('Error selecting files:', error);
    }
  };

  const handleConvertImages = async (
    outputFormat: 'webp' | 'jpeg' | 'png' | 'avif' | 'tiff'
  ) => {
    if (!isElectronReady || selectedFiles.length === 0) return;

    setIsConverting(true);
    try {
      const filePaths = selectedFiles.map((f) => f.path);
      const results = await window.imageConverter.batchConvert(
        filePaths,
        outputFormat,
        conversionOptions
      );
      setConversionResults(results);
    } catch (error) {
      console.error('Error converting images:', error);
    } finally {
      setIsConverting(false);
    }
  };

  const handleClearFiles = () => {
    setSelectedFiles([]);
    setConversionResults([]);
  };

  const formatCompressionInfo = (result: BatchConversionResult) => {
    if (!result.success || !result.originalSize || !result.newSize) return '';

    const originalSize = formatFileSize(result.originalSize);
    const newSize = formatFileSize(result.newSize);
    const ratio = result.compressionRatio || 0;

    return `${originalSize} → ${newSize} (${
      ratio > 0 ? '-' : '+'
    }${Math.abs(ratio).toFixed(1)}%)`;
  };

  if (!isElectronReady) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-800 mb-4">
            Image Converter
          </h1>
          <div className="animate-spin rounded-full h-8 w-8 border-4 border-gray-300 border-t-black mx-auto mb-4"></div>
          <p className="text-gray-600">Loading application...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100">
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-800 mb-2">
            Image Converter
          </h1>
          <p className="text-gray-600">
            Convert images to WebP, JPEG, PNG, AVIF, and TIFF formats offline
          </p>
        </div>

        {/* File Selection */}
        <div
          className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center cursor-pointer hover:bg-gray-50 transition-colors"
          onDragOver={(e: React.DragEvent<HTMLDivElement>) => {
            e.preventDefault();
            e.stopPropagation();
            e.currentTarget.classList.add("border-blue-400", "bg-blue-50");
          }}
          onDragLeave={(e: React.DragEvent<HTMLDivElement>) => {
            e.preventDefault();
            e.stopPropagation();
            e.currentTarget.classList.remove("border-blue-400", "bg-blue-50");
          }}
          onDrop={async (e: React.DragEvent<HTMLDivElement>) => {
            e.preventDefault();
            e.stopPropagation();
            e.currentTarget.classList.remove("border-blue-400", "bg-blue-50");

            if (!isElectronReady) return;

            try {
              // Get file paths from dropped files
              const droppedFiles = Array.from(e.dataTransfer.files);

              // Define the type for Electron's File with path property
              interface ElectronFile extends File {
                path: string;
              }

              // Cast to the Electron file type that includes path
              const filePaths = droppedFiles.map(
                (file) => (file as ElectronFile).path
              );

              const fileItems: FileItem[] = [];

              for (const filePath of filePaths) {
                const info = await window.imageConverter.getImageInfo(filePath);
                if (info.success && info.metadata) {
                  fileItems.push({
                    path: filePath,
                    name: filePath.split("/").pop() || filePath,
                    size: formatFileSize(info.metadata.size),
                  });
                }
              }

              setSelectedFiles(fileItems);
              setConversionResults([]);
            } catch (error) {
              console.error("Error processing dropped files:", error);
            }
          }}
          onClick={handleSelectFiles}
        >
          <div className="flex flex-col items-center">
            <svg
              className="w-12 h-12 text-gray-400 mb-3"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"
              ></path>
            </svg>
            <p className="text-gray-500 mb-2">
              Drag & drop images here or click to browse
            </p>
            <p className="text-xs text-gray-400">
              Supported formats: JPG, PNG, GIF
            </p>
          </div>
        </div>

        {/* Conversion Options */}
        {selectedFiles.length > 0 && (
          <div className="bg-white rounded-lg shadow-md p-6 mb-6">
            <h2 className="text-xl font-semibold text-gray-800 mb-4">
              Conversion Options
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Quality: {conversionOptions.quality}%
                </label>
                <input
                  type="range"
                  min="10"
                  max="100"
                  value={conversionOptions.quality}
                  onChange={(e) =>
                    setConversionOptions((prev) => ({
                      ...prev,
                      quality: parseInt(e.target.value),
                    }))
                  }
                  className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                />
              </div>

              <div className="space-y-2">
                <div className="flex items-center">
                  <input
                    type="checkbox"
                    id="maintainAspectRatio"
                    checked={conversionOptions.maintainAspectRatio}
                    onChange={(e) =>
                      setConversionOptions((prev) => ({
                        ...prev,
                        maintainAspectRatio: e.target.checked,
                      }))
                    }
                    className="mr-2"
                  />
                  <label
                    htmlFor="maintainAspectRatio"
                    className="text-sm text-gray-700"
                  >
                    Maintain aspect ratio
                  </label>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
              {["webp", "jpeg", "png", "avif", "tiff"].map((format) => (
                <button
                  key={format}
                  onClick={() =>
                    handleConvertImages(
                      format as "webp" | "jpeg" | "png" | "avif" | "tiff"
                    )
                  }
                  disabled={isConverting}
                  className="bg-green-500 hover:bg-green-600 disabled:bg-gray-400 text-white px-4 py-3 rounded-lg transition-colors font-medium"
                >
                  {isConverting
                    ? "Converting..."
                    : `To ${format.toUpperCase()}`}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Conversion Results */}
        {conversionResults.length > 0 && (
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-xl font-semibold text-gray-800 mb-4">
              Conversion Results
            </h2>

            <div className="space-y-3">
              {conversionResults.map((result, index) => (
                <div
                  key={index}
                  className={`p-4 rounded-lg border ${
                    result.success
                      ? "bg-green-50 border-green-200"
                      : "bg-red-50 border-red-200"
                  }`}
                >
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <p className="font-medium text-gray-800">
                        {result.inputPath.split("/").pop()}
                      </p>
                      {result.success ? (
                        <div className="mt-1">
                          <p className="text-sm text-green-600">
                            ✓ Conversion successful
                          </p>
                          <p className="text-sm text-gray-600">
                            {formatCompressionInfo(result)}
                          </p>
                        </div>
                      ) : (
                        <p className="text-sm text-red-600 mt-1">
                          ✗ {result.error}
                        </p>
                      )}
                    </div>

                    {result.success && result.outputPath && (
                      <div className="space-x-2 ml-4">
                        <button
                          onClick={() =>
                            window.imageConverter.openFile(result.outputPath!)
                          }
                          className="text-blue-500 hover:text-blue-600 text-sm underline"
                        >
                          Show in Finder
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Home;

