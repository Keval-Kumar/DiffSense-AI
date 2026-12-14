import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Camera, X, ScanText, AlertTriangle, Loader2 } from 'lucide-react';
import { recognizeImageText } from '../services/ocrService.js';

/**
 * Camera capture modal.
 * Only requests camera permission after the user explicitly opens this modal.
 */
export default function CameraCapture({ targetLabel, onTextCaptured, onClose }) {
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const [error, setError] = useState('');
  const [cameraReady, setCameraReady] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [ocrStatus, setOcrStatus] = useState('');

  useEffect(() => {
    let active = true;

    async function startCamera() {
      if (!navigator?.mediaDevices?.getUserMedia) {
        setError('Camera API is not supported in this browser or context (requires HTTPS or localhost).');
        return;
      }
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: 'environment', width: { ideal: 1280 }, height: { ideal: 720 } },
          audio: false,
        });
        if (!active) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          setCameraReady(true);
        }
      } catch (err) {
        if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
          setError('Camera permission was denied. Please allow camera access in your browser settings and try again.');
        } else if (err.name === 'NotFoundError' || err.name === 'DevicesNotFoundError') {
          setError('No camera device was detected on this system.');
        } else {
          setError(`Unable to access camera: ${err.message}`);
        }
      }
    }

    startCamera();

    return () => {
      active = false;
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
        streamRef.current = null;
      }
    };
  }, []);

  const handleCapture = async () => {
    if (!videoRef.current || !cameraReady) return;
    setProcessing(true);
    setOcrStatus('Capturing frame and initializing OCR...');

    try {
      const video = videoRef.current;
      const canvas = document.createElement('canvas');
      canvas.width = video.videoWidth || 1280;
      canvas.height = video.videoHeight || 720;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

      const text = await recognizeImageText(canvas, (info) => {
        setOcrStatus(info.message || 'Running OCR...');
      });

      if (!text.trim()) {
        setError('No readable text was detected in the captured image. Try holding the document steady with good lighting.');
        setProcessing(false);
        return;
      }

      onTextCaptured(text.trim());
      onClose();
    } catch (err) {
      setError(`OCR extraction failed: ${err.message}`);
      setProcessing(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.96 }}
        className="w-full max-w-xl glass-card rounded-2xl overflow-hidden border border-violet-500/30"
      >
        <div className="px-5 py-4 border-b border-slate-200/80 dark:border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Camera className="w-5 h-5 text-cyan-400" />
            <div>
              <h3 className="font-display font-semibold text-base text-slate-900 dark:text-white">
                Capture Document ({targetLabel})
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Local Tesseract.js OCR — image is processed in your browser
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-slate-200 dark:hover:bg-white/10 text-slate-500"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          {error ? (
            <div className="rounded-xl bg-rose-500/10 border border-rose-500/30 p-4 flex items-start gap-3 text-sm text-rose-600 dark:text-rose-300">
              <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" />
              <p>{error}</p>
            </div>
          ) : (
            <div className="relative rounded-xl overflow-hidden bg-black aspect-video flex items-center justify-center border border-white/10">
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                className="w-full h-full object-cover"
              />
              {!cameraReady && (
                <div className="absolute inset-0 flex items-center justify-center text-slate-300 text-sm gap-2">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Requesting camera access...
                </div>
              )}
            </div>
          )}

          {processing && (
            <div className="flex items-center gap-2 text-xs text-cyan-400 bg-cyan-500/10 border border-cyan-500/20 rounded-xl px-3 py-2">
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>{ocrStatus}</span>
            </div>
          )}

          <div className="flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-sm font-medium border border-slate-300 dark:border-white/15 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/5"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={!cameraReady || processing || !!error}
              onClick={handleCapture}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-violet-600 to-cyan-500 disabled:opacity-50 disabled:cursor-not-allowed shadow-glow-violet"
            >
              <ScanText className="w-4 h-4" />
              {processing ? 'Extracting...' : 'Capture & Extract Text'}
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
