import React, { useState } from 'react';
import { Phone, PhoneCall, Info, X, CheckCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

/**
 * Phone Support Component
 * Displays phone number for AI voice agent support
 * Shows in navbar and as a floating widget
 */
export default function PhoneSupport({ deviceId, compact = false }) {
  const [showInfo, setShowInfo] = useState(false);
  
  // This will be your Vapi phone number once you set it up
  // For now, it's a placeholder
  const SUPPORT_PHONE = '+1-XXX-XXX-XXXX'; // Replace with your Vapi number
  const SUPPORT_PHONE_DISPLAY = 'XXX-XXX-XXXX'; // Replace with formatted number
  
  const handleCall = () => {
    // On mobile, this will trigger the phone dialer
    window.location.href = `tel:${SUPPORT_PHONE}`;
  };

  if (compact) {
    // Compact version for navbar
    return (
      <div className="relative">
        <button
          onClick={() => setShowInfo(!showInfo)}
          className="inline-flex items-center gap-2 px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white rounded-lg text-sm font-medium transition-colors shadow-sm"
        >
          <Phone className="w-4 h-4" />
          <span className="hidden sm:inline">Call Support</span>
        </button>
        
        <AnimatePresence>
          {showInfo && (
            <>
              <div 
                className="fixed inset-0 z-40" 
                onClick={() => setShowInfo(false)}
              />
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="absolute right-0 mt-2 w-80 bg-white dark:bg-slate-800 rounded-lg shadow-xl border border-gray-200 dark:border-gray-700 z-50 p-4"
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <div className="w-10 h-10 bg-teal-100 dark:bg-teal-900/30 rounded-full flex items-center justify-center">
                      <PhoneCall className="w-5 h-5 text-teal-600" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900 dark:text-gray-100">
                        24/7 AI Health Support
                      </h3>
                      <p className="text-xs text-gray-600 dark:text-gray-400">
                        Bilingual Assistant
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => setShowInfo(false)}
                    className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
                
                <div className="space-y-3">
                  <div className="bg-teal-50 dark:bg-teal-900/20 rounded-lg p-3 text-center">
                    <p className="text-xs text-gray-600 dark:text-gray-400 mb-1">
                      Call Now
                    </p>
                    <p className="text-2xl font-bold text-teal-600 dark:text-teal-400">
                      {SUPPORT_PHONE_DISPLAY}
                    </p>
                  </div>
                  
                  <button
                    onClick={handleCall}
                    className="w-full bg-teal-600 hover:bg-teal-700 text-white py-3 rounded-lg font-medium transition-colors flex items-center justify-center gap-2"
                  >
                    <PhoneCall className="w-5 h-5" />
                    Call Now
                  </button>
                  
                  <div className="space-y-2 text-sm">
                    <div className="flex items-start gap-2">
                      <CheckCircle className="w-4 h-4 text-green-600 mt-0.5 flex-shrink-0" />
                      <p className="text-gray-600 dark:text-gray-400">
                        AI agent with access to your health data
                      </p>
                    </div>
                    <div className="flex items-start gap-2">
                      <CheckCircle className="w-4 h-4 text-green-600 mt-0.5 flex-shrink-0" />
                      <p className="text-gray-600 dark:text-gray-400">
                        English & Hindi support
                      </p>
                    </div>
                    <div className="flex items-start gap-2">
                      <CheckCircle className="w-4 h-4 text-green-600 mt-0.5 flex-shrink-0" />
                      <p className="text-gray-600 dark:text-gray-400">
                        Available 24/7
                      </p>
                    </div>
                  </div>
                  
                  <div className="pt-2 border-t border-gray-200 dark:border-gray-700">
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      Your Device ID: <span className="font-mono">{deviceId}</span>
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                      Have this ready when calling
                    </p>
                  </div>
                </div>
              </motion.div>
            </>
          )}
        </AnimatePresence>
      </div>
    );
  }

  // Full card version for dashboard
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-gradient-to-br from-teal-500 to-blue-600 rounded-xl p-6 text-white shadow-lg"
    >
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center">
            <PhoneCall className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-xl font-bold">24/7 Phone Support</h3>
            <p className="text-teal-100 text-sm">AI Health Assistant</p>
          </div>
        </div>
        <Info className="w-5 h-5 text-white/70" />
      </div>
      
      <div className="bg-white/10 backdrop-blur-sm rounded-lg p-4 mb-4">
        <p className="text-sm text-teal-100 mb-2">Call our AI assistant</p>
        <p className="text-3xl font-bold tracking-wide">{SUPPORT_PHONE_DISPLAY}</p>
      </div>
      
      <button
        onClick={handleCall}
        className="w-full bg-white text-teal-600 hover:bg-teal-50 py-3 rounded-lg font-semibold transition-colors flex items-center justify-center gap-2 shadow-md"
      >
        <Phone className="w-5 h-5" />
        Call Now
      </button>
      
      <div className="mt-4 space-y-2">
        <div className="flex items-center gap-2 text-sm">
          <CheckCircle className="w-4 h-4" />
          <span>Instant access to your health data</span>
        </div>
        <div className="flex items-center gap-2 text-sm">
          <CheckCircle className="w-4 h-4" />
          <span>Bilingual support (English & Hindi)</span>
        </div>
        <div className="flex items-center gap-2 text-sm">
          <CheckCircle className="w-4 h-4" />
          <span>No wait time, always available</span>
        </div>
      </div>
      
      <div className="mt-4 pt-4 border-t border-white/20">
        <p className="text-xs text-teal-100">
          Your Device ID: <span className="font-mono font-semibold">{deviceId}</span>
        </p>
        <p className="text-xs text-teal-100 mt-1">
          Keep this handy when calling for faster verification
        </p>
      </div>
    </motion.div>
  );
}
