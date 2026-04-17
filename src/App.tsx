/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Upload, Sparkles, Download, Share2, RefreshCw, Dog, Camera, Heart } from 'lucide-react';
import confetti from 'canvas-confetti';
import { transformDogImage } from './lib/gemini';

export default function App() {
  const [originalImage, setOriginalImage] = useState<string | null>(null);
  const [transformedImage, setTransformedImage] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        setOriginalImage(e.target?.result as string);
        setTransformedImage(null);
        setError(null);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleTransform = async () => {
    if (!originalImage) return;

    setIsProcessing(true);
    setError(null);

    try {
      // Extract mime type
      const mimeType = originalImage.split(';')[0].split(':')[1];
      const result = await transformDogImage(originalImage, mimeType);
      setTransformedImage(result);
      
      // Celebrate!
      confetti({
        particleCount: 150,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#ff69b4', '#9370db', '#ffd700', '#00ced1']
      });
    } catch (err) {
      setError("The magic failed this time. Please try another photo!");
      console.error(err);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleDownload = () => {
    if (!transformedImage) return;
    const link = document.createElement('a');
    link.href = transformedImage;
    link.download = 'whimsical-dog.png';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleShare = async () => {
    if (!transformedImage) return;
    
    try {
      // Convert base64 to blob for sharing
      const response = await fetch(transformedImage);
      const blob = await response.blob();
      const file = new File([blob], 'whimsical-dog.png', { type: 'image/png' });

      if (navigator.share) {
        await navigator.share({
          title: 'My Whimsical Dog',
          text: 'Look at this magical transformation of my dog!',
          files: [file],
        });
      } else {
        // Fallback: copy link or just alert
        alert("Sharing is not supported on this browser, but you can download the image!");
      }
    } catch (err) {
      console.error("Error sharing:", err);
    }
  };

  const reset = () => {
    setOriginalImage(null);
    setTransformedImage(null);
    setError(null);
  };

  return (
    <div className="min-h-screen bg-[#fdf2f8] text-[#4c1d95] font-sans selection:bg-pink-200 overflow-x-hidden">
      {/* Animated Background Elements */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <motion.div 
          animate={{ 
            scale: [1, 1.2, 1],
            rotate: [0, 90, 0],
            x: [0, 50, 0],
            y: [0, 30, 0]
          }}
          transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
          className="absolute -top-20 -left-20 w-96 h-96 bg-pink-200/30 rounded-full blur-3xl" 
        />
        <motion.div 
          animate={{ 
            scale: [1, 1.3, 1],
            rotate: [0, -120, 0],
            x: [0, -40, 0],
            y: [0, -60, 0]
          }}
          transition={{ duration: 25, repeat: Infinity, ease: "linear" }}
          className="absolute -bottom-20 -right-20 w-96 h-96 bg-purple-200/30 rounded-full blur-3xl" 
        />
      </div>

      <main className="relative z-10 max-w-4xl mx-auto px-6 py-12 md:py-20">
        {/* Header */}
        <header className="text-center mb-12">
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/50 border border-pink-200 text-pink-600 text-sm font-medium mb-6 shadow-sm"
          >
            <Sparkles className="w-4 h-4" />
            <span>AI Magic Studio</span>
          </motion.div>
          
          <motion.h1 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-5xl md:text-7xl font-extrabold font-display tracking-tight mb-6 bg-gradient-to-r from-pink-600 via-purple-600 to-indigo-600 bg-clip-text text-transparent"
          >
            Whimsical Dog <br /> Reimagined
          </motion.h1>
          
          <motion.p 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="text-lg md:text-xl text-purple-800/70 max-w-2xl mx-auto leading-relaxed"
          >
            Upload a photo of your furry friend and watch as they transform into a vibrant, 
            patchwork masterpiece inspired by magical storybooks.
          </motion.p>
        </header>

        {/* Content Area */}
        <div className="bg-white/70 backdrop-blur-xl rounded-[2.5rem] p-8 md:p-12 shadow-2xl shadow-purple-200/50 border border-white/50 relative overflow-hidden">
          <AnimatePresence mode="wait">
            {!originalImage ? (
              <motion.div
                key="upload"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="flex flex-col items-center justify-center py-20 border-2 border-dashed border-purple-200 rounded-[2rem] bg-purple-50/30 hover:bg-purple-50/50 transition-colors cursor-pointer group"
                onClick={() => fileInputRef.current?.click()}
              >
                <div className="w-20 h-20 bg-white rounded-2xl shadow-lg flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300">
                  <Camera className="w-10 h-10 text-pink-500" />
                </div>
                <h3 className="text-2xl font-semibold mb-2">Choose a Dog Photo</h3>
                <p className="text-purple-600/60 mb-8">Drag and drop or click to browse</p>
                <button className="px-8 py-3 bg-pink-500 hover:bg-pink-600 text-white rounded-full font-semibold shadow-lg shadow-pink-200 transition-all active:scale-95">
                  Select Image
                </button>
                <input 
                  type="file" 
                  ref={fileInputRef} 
                  onChange={handleFileUpload} 
                  accept="image/*" 
                  className="hidden" 
                />
              </motion.div>
            ) : (
              <motion.div
                key="preview"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="space-y-8"
              >
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
                  {/* Original Image */}
                  <div className="space-y-4">
                    <div className="flex items-center justify-between px-2">
                      <span className="text-sm font-bold uppercase tracking-wider text-purple-400">Original</span>
                      <button onClick={reset} className="text-sm text-pink-500 hover:text-pink-600 font-medium flex items-center gap-1">
                        <RefreshCw className="w-3 h-3" /> Change
                      </button>
                    </div>
                    <div className="aspect-square rounded-3xl overflow-hidden border-4 border-white shadow-xl bg-gray-100">
                      <img 
                        src={originalImage} 
                        alt="Original dog" 
                        className="w-full h-full object-cover"
                        referrerPolicy="no-referrer"
                      />
                    </div>
                  </div>

                  {/* Result Image */}
                  <div className="space-y-4 relative">
                    <div className="flex items-center justify-between px-2">
                      <span className="text-sm font-bold uppercase tracking-wider text-pink-400">Magic Result</span>
                      {transformedImage && (
                        <div className="flex gap-2">
                          <button 
                            onClick={handleDownload}
                            className="p-2 bg-white rounded-full shadow-md hover:shadow-lg text-purple-600 transition-all"
                            title="Download"
                          >
                            <Download className="w-4 h-4" />
                          </button>
                          <button 
                            onClick={handleShare}
                            className="p-2 bg-white rounded-full shadow-md hover:shadow-lg text-pink-600 transition-all"
                            title="Share"
                          >
                            <Share2 className="w-4 h-4" />
                          </button>
                        </div>
                      )}
                    </div>
                    <div className="aspect-square rounded-3xl overflow-hidden border-4 border-white shadow-xl bg-purple-50 flex items-center justify-center relative group">
                      {transformedImage ? (
                        <motion.img 
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          src={transformedImage} 
                          alt="Transformed dog" 
                          className="w-full h-full object-cover"
                          referrerPolicy="no-referrer"
                        />
                      ) : (
                        <div className="flex flex-col items-center text-center p-8">
                          {isProcessing ? (
                            <>
                              <motion.div
                                animate={{ rotate: 360 }}
                                transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
                                className="mb-6"
                              >
                                <Sparkles className="w-16 h-16 text-pink-400" />
                              </motion.div>
                              <h4 className="text-xl font-semibold mb-2 animate-pulse">Stitching Magic...</h4>
                              <p className="text-purple-600/60 text-sm">Our AI fairies are painting your dog with patchwork dreams.</p>
                            </>
                          ) : (
                            <>
                              <Dog className="w-16 h-16 text-purple-200 mb-4" />
                              <p className="text-purple-600/40">Ready for the transformation?</p>
                            </>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex flex-col items-center gap-4 pt-4">
                  {error && (
                    <motion.p 
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="text-red-500 text-sm font-medium bg-red-50 px-4 py-2 rounded-full"
                    >
                      {error}
                    </motion.p>
                  )}
                  
                  {!transformedImage && !isProcessing && (
                    <button 
                      onClick={handleTransform}
                      className="group relative px-12 py-4 bg-gradient-to-r from-pink-500 to-purple-600 text-white rounded-full font-bold text-lg shadow-xl shadow-purple-200 transition-all hover:scale-105 active:scale-95 overflow-hidden"
                    >
                      <span className="relative z-10 flex items-center gap-2">
                        <Sparkles className="w-5 h-5" />
                        Cast Magic Spell
                      </span>
                      <div className="absolute inset-0 bg-gradient-to-r from-purple-600 to-pink-500 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                    </button>
                  )}

                  {transformedImage && !isProcessing && (
                    <div className="flex gap-4">
                      <button 
                        onClick={reset}
                        className="px-8 py-3 bg-white border-2 border-purple-100 text-purple-600 rounded-full font-semibold hover:bg-purple-50 transition-all"
                      >
                        Start Over
                      </button>
                      <button 
                        onClick={handleTransform}
                        className="px-8 py-3 bg-pink-500 text-white rounded-full font-semibold shadow-lg shadow-pink-100 hover:bg-pink-600 transition-all flex items-center gap-2"
                      >
                        <RefreshCw className="w-4 h-4" /> Try Again
                      </button>
                    </div>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Footer Info */}
        <footer className="mt-16 text-center space-y-6">
          <div className="flex justify-center gap-8 text-purple-400">
            <div className="flex flex-col items-center gap-1">
              <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center shadow-sm mb-1">
                <Heart className="w-5 h-5 text-pink-400" />
              </div>
              <span className="text-[10px] uppercase font-bold tracking-widest">Made with Love</span>
            </div>
            <div className="flex flex-col items-center gap-1">
              <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center shadow-sm mb-1">
                <Sparkles className="w-5 h-5 text-purple-400" />
              </div>
              <span className="text-[10px] uppercase font-bold tracking-widest">AI Powered</span>
            </div>
          </div>
          
          <p className="text-purple-800/40 text-xs">
            &copy; 2024 Whimsical Dog Reimagined. All your dog's dreams are safe with us.
          </p>
        </footer>
      </main>

      {/* Decorative Floating Icons */}
      <div className="fixed inset-0 pointer-events-none z-0 opacity-10">
        <motion.div 
          animate={{ y: [0, -20, 0], rotate: [0, 10, 0] }}
          transition={{ duration: 5, repeat: Infinity }}
          className="absolute top-1/4 left-10"
        >
          <Dog className="w-12 h-12" />
        </motion.div>
        <motion.div 
          animate={{ y: [0, 20, 0], rotate: [0, -15, 0] }}
          transition={{ duration: 7, repeat: Infinity }}
          className="absolute bottom-1/4 right-10"
        >
          <Sparkles className="w-16 h-16" />
        </motion.div>
      </div>
    </div>
  );
}
