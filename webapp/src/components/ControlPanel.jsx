import React from 'react';
import { Power, Zap, Settings } from 'lucide-react';

export default function ControlPanel({ deviceId, onCommand }) {
  const controls = [
    { id: 'measure_pulse', label: 'Measure Pulse', icon: Zap, color: 'bg-red-600 hover:bg-red-700' },
    { id: 'measure_temp', label: 'Measure Temperature', icon: Settings, color: 'bg-orange-600 hover:bg-orange-700' },
    { id: 'auto_checkup', label: 'Auto Checkup', icon: Power, color: 'bg-blue-600 hover:bg-blue-700' }
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-white">Hardware Control</h1>
        <p className="text-gray-600 dark:text-gray-400 mt-1">Remote control your ESP32 device</p>
      </div>

      {/* Device Info */}
      <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm border border-gray-200 dark:border-gray-700">
        <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Device Information</h2>
        <div className="space-y-2">
          <div className="flex justify-between">
            <span className="text-gray-600 dark:text-gray-400">Device ID:</span>
            <span className="font-mono text-gray-900 dark:text-white">{deviceId}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-600 dark:text-gray-400">Type:</span>
            <span className="text-gray-900 dark:text-white">ESP32 Health Monitor</span>
          </div>
        </div>
      </div>

      {/* Control Buttons */}
      <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm border border-gray-200 dark:border-gray-700">
        <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Remote Commands</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {controls.map((control) => (
            <button
              key={control.id}
              onClick={() => onCommand(control.id)}
              className={`${control.color} text-white p-6 rounded-xl transition-all hover:shadow-lg flex flex-col items-center space-y-3`}
            >
              <control.icon size={32} />
              <span className="font-medium text-center">{control.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Instructions */}
      <div className="bg-blue-50 dark:bg-blue-900/20 rounded-xl p-6 border border-blue-200 dark:border-blue-800">
        <h3 className="font-semibold text-blue-900 dark:text-blue-300 mb-2">How to Use</h3>
        <ul className="space-y-2 text-sm text-blue-800 dark:text-blue-400">
          <li>• Click any button to send a command to your device</li>
          <li>• Make sure your device is connected and powered on</li>
          <li>• Commands are executed immediately on the ESP32</li>
          <li>• Check the device display for real-time feedback</li>
        </ul>
      </div>
    </div>
  );
}
