import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  Phone,
  AlertCircle,
  Activity,
  Heart,
  Droplet,
  Wind,
  MapPin,
  Clock,
  Navigation,
  CheckCircle,
  Truck,
  Thermometer,
  Star,
  Building2
} from 'lucide-react';

export default function EmergencySOS({ healthData }) {
  const [emergencyActive, setEmergencyActive] = useState(false);
  const [ambulanceStatus, setAmbulanceStatus] = useState(null);
  const [eta, setEta] = useState(8);

  // Mock vitals with realistic fluctuations
  const [vitals, setVitals] = useState({
    heartRate: healthData.heartRate || 72,
    spO2: healthData.spO2 || 98,
    bloodPressure: { systolic: 120, diastolic: 80 },
    temperature: healthData.temperature || 36.6,
    respiratoryRate: 16,
  });

  useEffect(() => {
    if (emergencyActive) {
      const timer = setInterval(() => {
        setEta((prev) => Math.max(0, prev - 1));
      }, 1000);

      return () => clearInterval(timer);
    }
  }, [emergencyActive]);

  useEffect(() => {
    // Simulate real-time vitals monitoring
    const interval = setInterval(() => {
      setVitals((prev) => ({
        heartRate: Math.max(60, Math.min(100, prev.heartRate + (Math.random() - 0.5) * 4)),
        spO2: Math.max(95, Math.min(100, prev.spO2 + (Math.random() - 0.5) * 2)),
        bloodPressure: {
          systolic: Math.max(110, Math.min(130, prev.bloodPressure.systolic + (Math.random() - 0.5) * 3)),
          diastolic: Math.max(70, Math.min(90, prev.bloodPressure.diastolic + (Math.random() - 0.5) * 2)),
        },
        temperature: Math.max(36, Math.min(38, prev.temperature + (Math.random() - 0.5) * 0.3)),
        respiratoryRate: Math.max(12, Math.min(20, prev.respiratoryRate + (Math.random() - 0.5) * 1)),
      }));
    }, 2000);

    return () => clearInterval(interval);
  }, []);

  const handleEmergencyCall = () => {
    setEmergencyActive(true);
    setAmbulanceStatus('dispatched');
    
    setTimeout(() => setAmbulanceStatus('enroute'), 3000);
    setTimeout(() => setAmbulanceStatus('arriving'), 6000);
  };

  const getVitalStatus = (type, value) => {
    const ranges = {
      heartRate: { normal: [60, 100], warning: [50, 110] },
      spO2: { normal: [95, 100], warning: [90, 95] },
      temperature: { normal: [36, 38], warning: [35, 39] },
      respiratoryRate: { normal: [12, 20], warning: [10, 24] },
    };

    const range = ranges[type];
    if (!range) return 'normal';

    if (value >= range.normal[0] && value <= range.normal[1]) return 'normal';
    if (value >= range.warning[0] && value <= range.warning[1]) return 'warning';
    return 'critical';
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'normal':
        return 'text-green-600 bg-green-50 dark:bg-green-950/20 border-green-200 dark:border-green-800';
      case 'warning':
        return 'text-yellow-600 bg-yellow-50 dark:bg-yellow-950/20 border-yellow-200 dark:border-yellow-800';
      case 'critical':
        return 'text-red-600 bg-red-50 dark:bg-red-950/20 border-red-200 dark:border-red-800';
      default:
        return 'text-gray-600 bg-gray-50 dark:bg-gray-950/20 border-gray-200 dark:border-gray-800';
    }
  };

  const emergencyContacts = [
    { name: 'Emergency Hotline', number: '911', type: 'Primary' },
    { name: 'Poison Control', number: '1-800-222-1222', type: 'Specialized' },
    { name: 'Mental Health Crisis', number: '988', type: 'Crisis' },
    { name: 'MediX Emergency', number: '+1 (555) 123-4567', type: 'Hospital' },
  ];

  const nearbyHospitals = [
    {
      id: 1,
      name: 'City General Hospital',
      distance: '1.2 km',
      time: '5 min',
      address: '123 Medical Center Dr',
      emergency: true,
      rating: 4.8,
      available: true,
    },
    {
      id: 2,
      name: 'St. Mary\'s Medical Center',
      distance: '2.5 km',
      time: '8 min',
      address: '456 Healthcare Ave',
      emergency: true,
      rating: 4.6,
      available: true,
    },
    {
      id: 3,
      name: 'Regional Trauma Center',
      distance: '3.8 km',
      time: '12 min',
      address: '789 Emergency Blvd',
      emergency: true,
      rating: 4.9,
      available: false,
    },
    {
      id: 4,
      name: 'Community Health Clinic',
      distance: '4.2 km',
      time: '15 min',
      address: '321 Wellness St',
      emergency: false,
      rating: 4.5,
      available: true,
    },
  ];

  return (
    <div className="min-h-screen py-12 px-4">
      <div className="max-w-7xl mx-auto">
        {/* Enhanced Header with Medical Illustration */}
        <div className="relative overflow-hidden bg-gradient-to-r from-red-600 via-orange-600 to-red-700 rounded-2xl p-8 mb-12 shadow-2xl">
          <div className="relative z-10 text-center">
            <div className="inline-flex items-center gap-2 bg-white/20 backdrop-blur-sm px-4 py-2 rounded-full mb-4">
              <AlertCircle className="w-5 h-5 text-white animate-pulse" />
              <span className="text-sm text-white font-semibold">24/7 Emergency Services</span>
            </div>
            <h1 className="text-5xl font-bold text-white mb-3">Emergency Care</h1>
            <p className="text-xl text-red-100 max-w-2xl mx-auto">
              Immediate medical assistance available around the clock
            </p>
          </div>
          {/* Decorative emergency illustration */}
          <div className="absolute right-0 top-0 bottom-0 w-1/3 opacity-10">
            <svg viewBox="0 0 200 200" className="h-full w-full">
              <path d="M100 40 L100 160 M40 100 L160 100" stroke="white" strokeWidth="12" strokeLinecap="round"/>
              <circle cx="100" cy="100" r="70" stroke="white" strokeWidth="8" fill="none"/>
            </svg>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Emergency Action Panel */}
          <div className="lg:col-span-2 space-y-6">
            {/* Enhanced Emergency Button */}
            <div className="bg-card border-2 border-red-200 dark:border-red-800 rounded-2xl p-8 shadow-xl bg-gradient-to-br from-red-50 to-white dark:from-red-950/20 dark:to-slate-900">
              <div className="text-center">
                <div className="relative mb-6">
                  <div className="absolute inset-0 bg-red-500/10 rounded-full blur-3xl"></div>
                  <div className="relative w-24 h-24 mx-auto bg-gradient-to-br from-red-100 to-orange-100 dark:from-red-900/30 dark:to-orange-900/30 rounded-full flex items-center justify-center">
                    <AlertCircle className="w-12 h-12 text-red-600 dark:text-red-400 animate-pulse" />
                  </div>
                </div>
                <h2 className="text-3xl font-bold text-gray-900 dark:text-gray-100 mb-3">
                  Medical Emergency?
                </h2>
                <p className="text-gray-600 dark:text-gray-400 mb-8 text-lg">
                  Press the button below to immediately connect with emergency services
                </p>
                {!emergencyActive ? (
                  <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                    <button
                      onClick={handleEmergencyCall}
                      className="relative bg-gradient-to-br from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 text-white h-40 w-40 rounded-full text-xl font-bold shadow-2xl mx-auto flex flex-col items-center justify-center gap-3 transition-all group"
                    >
                      <div className="absolute inset-0 bg-red-400 rounded-full animate-ping opacity-20"></div>
                      <Phone className="w-14 h-14 relative z-10 group-hover:rotate-12 transition-transform" />
                      <span className="relative z-10">CALL 911</span>
                    </button>
                  </motion.div>
                ) : (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="space-y-6"
                  >
                    <div className="inline-flex items-center gap-3 bg-green-100 dark:bg-green-950/30 px-6 py-3 rounded-full">
                      <CheckCircle className="w-6 h-6 text-green-600" />
                      <span className="text-green-700 dark:text-green-400 font-semibold">Emergency Alert Sent</span>
                    </div>

                    {/* Ambulance Status */}
                    <div className="bg-white dark:bg-slate-800 border-2 border-blue-200 dark:border-blue-800 rounded-xl p-6">
                      <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center gap-3">
                          <div className="p-3 bg-blue-100 dark:bg-blue-900/30 rounded-lg">
                            <Truck className="w-6 h-6 text-blue-600" />
                          </div>
                          <div>
                            <p className="font-semibold text-gray-900 dark:text-gray-100">Ambulance Status</p>
                            <p className="text-sm text-gray-600 dark:text-gray-400 capitalize">
                              {ambulanceStatus?.replace('-', ' ')}
                            </p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-2xl font-bold text-blue-600">{eta} min</p>
                          <p className="text-xs text-gray-600 dark:text-gray-400">Estimated Arrival</p>
                        </div>
                      </div>
                      <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                        <div 
                          className="bg-blue-600 h-2 rounded-full transition-all duration-1000"
                          style={{ width: `${((8 - eta) / 8) * 100}%` }}
                        ></div>
                      </div>
                    </div>

                    {/* Live Location */}
                    <div className="bg-gradient-to-br from-gray-50 to-blue-50 dark:from-gray-800 dark:to-blue-950/20 rounded-xl p-6">
                      <div className="flex items-start gap-3 mb-4">
                        <Navigation className="w-5 h-5 text-blue-600 mt-1" />
                        <div>
                          <p className="font-semibold text-gray-900 dark:text-gray-100 mb-1">Your Location Shared</p>
                          <p className="text-sm text-gray-600 dark:text-gray-400 flex items-center gap-2">
                            <MapPin className="w-4 h-4" />
                            123 Main Street, Medical District, CA 90210
                          </p>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                )}

                <div className="grid grid-cols-2 gap-4 mt-8">
                  <div className="text-left p-4 bg-white dark:bg-slate-800 rounded-lg border border-gray-200 dark:border-gray-700">
                    <Clock className="w-8 h-8 text-teal-600 mb-2" />
                    <p className="text-sm text-gray-600 dark:text-gray-400">Response Time</p>
                    <p className="text-xl font-bold text-gray-900 dark:text-gray-100">&lt; 8 min</p>
                  </div>
                  <div className="text-left p-4 bg-white dark:bg-slate-800 rounded-lg border border-gray-200 dark:border-gray-700">
                    <Phone className="w-8 h-8 text-blue-600 mb-2" />
                    <p className="text-sm text-gray-600 dark:text-gray-400">Direct Line</p>
                    <p className="text-xl font-bold text-gray-900 dark:text-gray-100">911</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Emergency Contacts */}
            <div className="bg-card border border-border rounded-xl p-6 shadow-sm">
              <h3 className="text-xl font-semibold text-gray-900 dark:text-gray-100 mb-4">Emergency Contacts</h3>
              <div className="space-y-3">
                {emergencyContacts.map((contact) => (
                  <div
                    key={contact.name}
                    className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-800 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                  >
                    <div>
                      <p className="font-semibold text-gray-900 dark:text-gray-100">{contact.name}</p>
                      <p className="text-sm text-gray-600 dark:text-gray-400">{contact.type}</p>
                    </div>
                    <a href={`tel:${contact.number}`}>
                      <button className="inline-flex items-center gap-2 px-4 py-2 border border-border rounded-lg text-sm font-medium hover:bg-accent transition-colors">
                        <Phone className="w-4 h-4" />
                        {contact.number}
                      </button>
                    </a>
                  </div>
                ))}
              </div>
            </div>

            {/* Nearby Hospitals */}
            <div className="bg-card border border-border rounded-xl p-6 shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-xl font-semibold text-gray-900 dark:text-gray-100 flex items-center gap-2">
                  <Building2 className="w-5 h-5 text-teal-600" />
                  Nearby Hospitals
                </h3>
                <button className="text-sm text-teal-600 hover:text-teal-700 font-medium">
                  View Map
                </button>
              </div>
              <div className="space-y-3">
                {nearbyHospitals.map((hospital) => (
                  <div
                    key={hospital.id}
                    className={`p-4 rounded-lg border-2 transition-all ${
                      hospital.available
                        ? 'bg-white dark:bg-slate-800 border-gray-200 dark:border-gray-700 hover:border-teal-300 dark:hover:border-teal-700'
                        : 'bg-gray-50 dark:bg-gray-900 border-gray-200 dark:border-gray-800 opacity-60'
                    }`}
                  >
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <h4 className="font-semibold text-gray-900 dark:text-gray-100">{hospital.name}</h4>
                          {hospital.emergency && (
                            <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-red-100 dark:bg-red-950/30 text-red-700 dark:text-red-400">
                              24/7 ER
                            </span>
                          )}
                        </div>
                        <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">{hospital.address}</p>
                        <div className="flex items-center gap-4 text-sm">
                          <div className="flex items-center gap-1 text-gray-600 dark:text-gray-400">
                            <MapPin className="w-4 h-4" />
                            <span>{hospital.distance}</span>
                          </div>
                          <div className="flex items-center gap-1 text-gray-600 dark:text-gray-400">
                            <Clock className="w-4 h-4" />
                            <span>{hospital.time}</span>
                          </div>
                          <div className="flex items-center gap-1 text-yellow-600">
                            <Star className="w-4 h-4 fill-yellow-400" />
                            <span>{hospital.rating}</span>
                          </div>
                        </div>
                      </div>
                      <div className="flex flex-col gap-2 ml-4">
                        {hospital.available ? (
                          <>
                            <button className="px-3 py-1.5 bg-teal-600 text-white rounded-lg text-xs font-medium hover:bg-teal-700 transition-colors whitespace-nowrap">
                              Get Directions
                            </button>
                            <button className="px-3 py-1.5 border border-border rounded-lg text-xs font-medium hover:bg-accent transition-colors whitespace-nowrap">
                              Call Hospital
                            </button>
                          </>
                        ) : (
                          <span className="px-3 py-1.5 bg-gray-200 dark:bg-gray-800 text-gray-600 dark:text-gray-400 rounded-lg text-xs font-medium text-center">
                            At Capacity
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              
              {/* Map Placeholder */}
              <div className="mt-4 bg-gradient-to-br from-gray-100 to-gray-200 dark:from-gray-800 dark:to-gray-900 rounded-lg p-8 text-center border-2 border-dashed border-gray-300 dark:border-gray-700">
                <MapPin className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">Interactive Map</p>
                <p className="text-xs text-gray-500 dark:text-gray-500">
                  Click "View Map" to see hospital locations on an interactive map
                </p>
              </div>
            </div>
          </div>

          {/* Real-time Vitals Panel */}
          <div className="space-y-6">
            <div className="bg-card border border-border rounded-xl p-6 shadow-sm">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-semibold text-gray-900 dark:text-gray-100">Live Vitals Monitor</h3>
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                  <span className="text-xs text-gray-600 dark:text-gray-400">Live</span>
                </div>
              </div>

              <div className="space-y-4">
                {/* Heart Rate */}
                <div
                  className={`p-4 rounded-lg border-2 ${getStatusColor(
                    getVitalStatus('heartRate', vitals.heartRate)
                  )}`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <Heart className="w-5 h-5" />
                      <span className="font-semibold">Heart Rate</span>
                    </div>
                    <Activity className="w-4 h-4" />
                  </div>
                  <p className="text-3xl font-bold">{Math.round(vitals.heartRate)}</p>
                  <p className="text-sm">bpm</p>
                </div>

                {/* SpO2 */}
                <div
                  className={`p-4 rounded-lg border-2 ${getStatusColor(
                    getVitalStatus('spO2', vitals.spO2)
                  )}`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <Wind className="w-5 h-5" />
                      <span className="font-semibold">Blood Oxygen</span>
                    </div>
                    <Activity className="w-4 h-4" />
                  </div>
                  <p className="text-3xl font-bold">{Math.round(vitals.spO2)}%</p>
                  <p className="text-sm">SpO₂</p>
                </div>

                {/* Blood Pressure */}
                <div className="p-4 rounded-lg border-2 bg-blue-50 dark:bg-blue-950/20 text-blue-600 border-blue-200 dark:border-blue-800">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <Droplet className="w-5 h-5" />
                      <span className="font-semibold">Blood Pressure</span>
                    </div>
                    <Activity className="w-4 h-4" />
                  </div>
                  <p className="text-3xl font-bold">
                    {Math.round(vitals.bloodPressure.systolic)}/
                    {Math.round(vitals.bloodPressure.diastolic)}
                  </p>
                  <p className="text-sm">mmHg</p>
                </div>

                {/* Temperature */}
                <div
                  className={`p-4 rounded-lg border-2 ${getStatusColor(
                    getVitalStatus('temperature', vitals.temperature)
                  )}`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <Thermometer className="w-5 h-5" />
                      <span className="font-semibold">Temperature</span>
                    </div>
                  </div>
                  <p className="text-3xl font-bold">{vitals.temperature.toFixed(1)}°C</p>
                  <p className="text-sm">Body Temp</p>
                </div>

                {/* Respiratory Rate */}
                <div
                  className={`p-4 rounded-lg border-2 ${getStatusColor(
                    getVitalStatus('respiratoryRate', vitals.respiratoryRate)
                  )}`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <Wind className="w-5 h-5" />
                      <span className="font-semibold">Respiratory Rate</span>
                    </div>
                  </div>
                  <p className="text-3xl font-bold">{Math.round(vitals.respiratoryRate)}</p>
                  <p className="text-sm">breaths/min</p>
                </div>
              </div>

              <div className="mt-6 p-4 bg-blue-50 dark:bg-blue-950/20 rounded-lg">
                <p className="text-sm text-blue-900 dark:text-blue-300">
                  <strong>Note:</strong> Vitals are being monitored in real-time. 
                  Emergency services will receive this data automatically.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
