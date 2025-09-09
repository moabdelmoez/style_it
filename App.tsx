import React, { useState, useCallback, useRef } from 'react';
import { generateTryOnImage } from './services/geminiService';
import type { ImageData, GeneratedResult } from './types';
import { ImagePreview } from './components/ImagePreview';
import { Loader } from './components/Loader';
import { Icon } from './components/Icon';
import { ResultCard } from './components/ResultCard';

const translations = {
  en: {
    title: 'Style It Yourself!',
    subtitle: 'Fit Check in Seconds!',
    baseImageTitle: '1. Base Image',
    styleImageTitle: '2. Style Image',
    takePhoto: 'Take a Photo',
    uploadImage: 'Upload Image',
    generateStyle: 'Generate Style',
    generating: 'Generating...',
    results: 'Results',
    errorPrefix: 'Failed to generate images:',
    errorNoImages: 'Please provide a base image and at least one style image.',
    lang_arabic: 'عربي',
    lang_english: 'English',
    errorCouldNotProcess: 'Could not process image.',
  },
  ar: {
    title: 'ستايلك بنفسك!',
    subtitle: 'من غير بروڤا… شوفها عليك',
    baseImageTitle: '١. الصورة الأساسية',
    styleImageTitle: '٢. صورة التصميم',
    takePhoto: 'التقط صورة',
    uploadImage: 'ارفع صورة',
    generateStyle: 'إنشاء التصميم',
    generating: 'جاري الإنشاء...',
    results: 'النتائج',
    errorPrefix: 'فشل في إنشاء الصور:',
    errorNoImages: 'يرجى تقديم الصورة الأساسية وصورة تصميم واحدة على الأقل.',
    lang_arabic: 'عربي',
    lang_english: 'English',
    errorCouldNotProcess: 'لا يمكن معالجة الصورة.',
  }
};


const App: React.FC = () => {
  const [baseImage, setBaseImage] = useState<ImageData | null>(null);
  const [styleImages, setStyleImages] = useState<ImageData[]>([]);
  const [generatedResults, setGeneratedResults] = useState<GeneratedResult[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [language, setLanguage] = useState<'en' | 'ar'>('en');

  const t = translations[language];

  const toggleLanguage = () => {
    setLanguage(prev => prev === 'en' ? 'ar' : 'en');
  };

  const fileToImageData = (file: File): Promise<ImageData> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64String = (reader.result as string).split(',')[1];
        if (base64String) {
          resolve({
            base64: base64String,
            mimeType: file.type,
            name: file.name,
          });
        } else {
          reject(new Error("Failed to read file as base64"));
        }
      };
      reader.onerror = (error) => reject(error);
      reader.readAsDataURL(file);
    });
  };

  const handleBaseImageChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      try {
        const imageData = await fileToImageData(file);
        setBaseImage(imageData);
      } catch (err) {
        setError(t.errorCouldNotProcess);
      }
    }
  };

  const handleStyleImagesChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files) {
      try {
        const imagePromises = Array.from(files).map(fileToImageData);
        const newImages = await Promise.all(imagePromises);
        setStyleImages(prev => [...prev, ...newImages]);
      } catch (err) {
        setError(t.errorCouldNotProcess);
      }
    }
  };

  const handleGenerate = useCallback(async () => {
    if (!baseImage || styleImages.length === 0) {
      setError(t.errorNoImages);
      return;
    }

    setIsLoading(true);
    setError(null);
    setGeneratedResults([]);

    try {
      for (const styleImage of styleImages) {
        const images = await generateTryOnImage(baseImage, [styleImage]);
        if (images.length > 0) {
           const newResult: GeneratedResult = {
              generated: images[0],
              base: baseImage,
              style: styleImage,
            };
            setGeneratedResults(prev => [...prev, newResult]);
        }
      }
    } catch (err: any) {
      console.error(err);
      setError(`${t.errorPrefix} ${err.message}`);
    } finally {
      setIsLoading(false);
    }
  }, [baseImage, styleImages, language]);

  const isGenerateDisabled = !baseImage || styleImages.length === 0 || isLoading;

  return (
    <div dir={language === 'ar' ? 'rtl' : 'ltr'} className="min-h-screen bg-gray-100 flex flex-col items-center p-4 sm:p-6 lg:p-8">
      <div className="w-full max-w-6xl">
        <header className="flex justify-between items-center w-full mb-8">
          <button className="text-gray-600">
            <Icon name="menu" className="w-8 h-8"/>
          </button>
          <div className="text-center">
            <h1 className="text-4xl sm:text-5xl font-bold text-fuchsia-600">{t.title}</h1>
            <p className="mt-2 inline-block bg-fuchsia-600 text-white text-sm font-semibold px-4 py-1 rounded-full">{t.subtitle}</p>
          </div>
          <div className="flex items-center gap-4">
             <button
              onClick={toggleLanguage}
              className={`border border-fuchsia-600 text-fuchsia-600 rounded-full px-6 py-2 text-sm font-bold transition-colors hover:bg-fuchsia-100 ${language === 'en' ? 'font-cairo' : 'font-mono'}`}
            >
              {language === 'en' ? t.lang_arabic : t.lang_english}
            </button>
          </div>
        </header>

        <main className="space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <ImageUploader
              id="base-image-upload"
              title={t.baseImageTitle}
              onFileChange={handleBaseImageChange}
              preview={baseImage ? <ImagePreview image={baseImage} onRemove={() => setBaseImage(null)} /> : null}
              buttonOrder="camera-first"
              translations={{takePhoto: t.takePhoto, uploadImage: t.uploadImage}}
            />
            <ImageUploader
              id="style-images-upload"
              title={t.styleImageTitle}
              onFileChange={handleStyleImagesChange}
              multiple
              preview={styleImages.length > 0 ? (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {styleImages.map((img, idx) => (
                    <ImagePreview key={idx} image={img} onRemove={() => setStyleImages(imgs => imgs.filter((_, i) => i !== idx))} />
                  ))}
                </div>
              ) : null}
              buttonOrder="upload-first"
              translations={{takePhoto: t.takePhoto, uploadImage: t.uploadImage}}
            />
          </div>

          <div className="text-center">
            <button
              onClick={handleGenerate}
              disabled={isGenerateDisabled}
              className={`px-10 py-4 text-lg font-bold rounded-full transition-all duration-300 ease-in-out transform hover:scale-105 flex items-center justify-center mx-auto
                ${isGenerateDisabled
                  ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                  : 'bg-gray-800 hover:bg-black text-white shadow-lg'
                }`}
            >
              <Icon name="sparkles" className="w-6 h-6 me-3" />
              {isLoading ? t.generating : t.generateStyle}
            </button>
          </div>
          
          {error && <div className="text-center bg-red-100 border border-red-400 text-red-700 p-4 rounded-lg">{error}</div>}

          {isLoading && generatedResults.length === 0 && <Loader />}

          {generatedResults.length > 0 && (
            <section className="bg-white/50 p-6 rounded-xl">
              <h2 className="text-2xl font-bold mb-4 text-center text-fuchsia-600">
                {t.results}
                {isLoading && <span className="text-base font-normal animate-pulse"> ({t.generating})</span>}
              </h2>
              <div className="flex flex-col gap-6">
                {generatedResults.map((result, idx) => (
                  <ResultCard key={idx} result={result} />
                ))}
              </div>
            </section>
          )}
        </main>
      </div>
    </div>
  );
};


interface ImageUploaderProps {
  id: string;
  title: string;
  onFileChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  multiple?: boolean;
  preview: React.ReactNode;
  buttonOrder: 'camera-first' | 'upload-first';
  translations: {
    takePhoto: string;
    uploadImage: string;
  };
}

const ImageUploader: React.FC<ImageUploaderProps> = ({ id, title, onFileChange, multiple = false, preview, buttonOrder, translations }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleTriggerClick = () => {
    fileInputRef.current?.click();
  };

  const buttons = [
    <button key="camera" onClick={handleTriggerClick} className="bg-gray-200 text-gray-700 rounded-full px-6 py-3 font-semibold flex items-center justify-center transition-colors hover:bg-gray-300">
      <Icon name="camera" className="w-5 h-5 me-2" />
      {translations.takePhoto}
    </button>,
    <button key="upload" onClick={handleTriggerClick} className="bg-gray-200 text-gray-700 rounded-full px-6 py-3 font-semibold flex items-center justify-center transition-colors hover:bg-gray-300">
      <Icon name="upload" className="w-5 h-5 me-2" />
      {translations.uploadImage}
    </button>
  ];

  if (buttonOrder === 'upload-first') {
    buttons.reverse();
  }

  return (
    <div className="bg-white p-6 rounded-2xl shadow-sm h-full flex flex-col">
      <h2 className="text-center text-lg font-medium text-gray-700">{title}</h2>
      <div className="mt-4 p-6 border-2 border-dashed border-gray-300 rounded-xl flex-grow flex flex-col justify-center">
        {preview ? (
          preview
        ) : (
          <div className="flex items-center justify-center gap-4 flex-wrap">
            {buttons}
          </div>
        )}
      </div>
      <input
        ref={fileInputRef}
        id={id}
        type="file"
        accept="image/*"
        capture="environment"
        multiple={multiple}
        className="hidden"
        onChange={onFileChange}
        // Add a key to reset the input value, allowing re-upload of the same file
        key={id + (preview ? 'filled' : 'empty')}
      />
    </div>
  );
};

export default App;