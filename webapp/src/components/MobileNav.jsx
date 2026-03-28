import React from 'react';
import { Home, Activity, Bot, AlertCircle } from 'lucide-react';

export default function MobileNav({ activeTab, setActiveTab }) {
  const tabs = [
    { id: 'dashboard', icon: Home, label: 'Home' },
    { id: 'health', icon: Activity, label: 'Health' },
    { id: 'tobby', icon: Bot, label: 'AI' },
    { id: 'emergency', icon: AlertCircle, label: 'SOS', color: 'text-red-600 dark:text-red-400' }
  ];

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 z-50 md:hidden safe-area-bottom">
      <div className="flex justify-around items-center h-20 pb-safe">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex flex-col items-center justify-center flex-1 h-full transition-colors active:scale-95 ${
              activeTab === tab.id
                ? tab.color || 'text-blue-600 dark:text-blue-400'
                : 'text-gray-500 dark:text-gray-400'
            }`}
          >
            <tab.icon size={22} strokeWidth={activeTab === tab.id ? 2.5 : 2} />
            <span className={`text-xs mt-1.5 font-medium ${activeTab === tab.id ? 'font-semibold' : ''}`}>
              {tab.label}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
