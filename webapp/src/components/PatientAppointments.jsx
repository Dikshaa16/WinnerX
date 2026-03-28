import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { database } from '../firebase';
import { ref, onValue, set } from 'firebase/database';
import {
  Calendar, Clock, Video, MapPin, Phone, User, Check, X,
  AlertCircle, ChevronRight, FileText
} from 'lucide-react';
import { format, isPast, isFuture } from 'date-fns';

export default function PatientAppointments({ deviceId }) {
  const [appointments, setAppointments] = useState([]);
  const [filter, setFilter] = useState('upcoming');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!deviceId) return;

    const appointmentsRef = ref(database, `patient_appointments/${deviceId}`);
    const unsubscribe = onValue(appointmentsRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        const appointmentsArray = Object.entries(data).map(([id, apt]) => ({
          id,
          ...apt
        })).sort((a, b) => {
          const dateA = new Date(`${a.date} ${a.time}`).getTime();
          const dateB = new Date(`${b.date} ${b.time}`).getTime();
          return dateB - dateA;
        });
        setAppointments(appointmentsArray);
      } else {
        setAppointments([]);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, [deviceId]);

  const confirmAppointment = async (appointmentId) => {
    const appointmentRef = ref(database, `patient_appointments/${deviceId}/${appointmentId}/status`);
    await set(appointmentRef, 'confirmed');
    alert('✅ Appointment confirmed!');
  };

  const cancelAppointment = async (appointmentId) => {
    if (window.confirm('Are you sure you want to cancel this appointment?')) {
      const appointmentRef = ref(database, `patient_appointments/${deviceId}/${appointmentId}/status`);
      await set(appointmentRef, 'cancelled');
      alert('Appointment cancelled');
    }
  };

  const filteredAppointments = appointments.filter(apt => {
    const aptDate = new Date(`${apt.date} ${apt.time}`);
    if (filter === 'upcoming') return isFuture(aptDate) && apt.status !== 'cancelled';
    if (filter === 'past') return isPast(aptDate) || apt.status === 'completed';
    if (filter === 'cancelled') return apt.status === 'cancelled';
    return true;
  });

  const getStatusColor = (status) => {
    switch (status) {
      case 'confirmed': return 'bg-green-100 text-green-600 border-green-200';
      case 'scheduled': return 'bg-blue-100 text-blue-600 border-blue-200';
      case 'completed': return 'bg-gray-100 text-gray-600 border-gray-200';
      case 'cancelled': return 'bg-red-100 text-red-600 border-red-200';
      default: return 'bg-gray-100 text-gray-600 border-gray-200';
    }
  };

  const getLocationIcon = (location) => {
    if (location?.includes('Video')) return <Video className="w-5 h-5" />;
    if (location?.includes('Phone')) return <Phone className="w-5 h-5" />;
    return <MapPin className="w-5 h-5" />;
  };

  if (loading) {
    return (
      <div className="bg-white dark:bg-slate-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700">
        <div className="animate-pulse space-y-4">
          {[1, 2, 3].map(i => (
            <div key={i} className="h-24 bg-gray-200 dark:bg-gray-700 rounded"></div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Enhanced Header with Medical Illustration */}
      <div className="relative overflow-hidden bg-gradient-to-r from-blue-600 via-purple-600 to-indigo-600 rounded-2xl p-8 text-white shadow-xl">
        <div className="relative z-10">
          <div className="flex items-center justify-between">
            <div>
              <div className="inline-flex items-center gap-2 bg-white/20 backdrop-blur-sm px-4 py-2 rounded-full mb-3">
                <Calendar className="w-5 h-5 text-white" />
                <span className="text-sm text-white font-semibold">Healthcare Scheduling</span>
              </div>
              <h1 className="text-4xl font-bold mb-2">My Appointments</h1>
              <p className="text-blue-100 text-lg">Manage your scheduled consultations</p>
            </div>
            <div className="hidden md:block">
              <div className="w-24 h-24 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center">
                <Calendar className="w-12 h-12 text-white" />
              </div>
            </div>
          </div>
        </div>
        {/* Decorative pattern */}
        <div className="absolute right-0 top-0 bottom-0 w-1/3 opacity-10">
          <svg viewBox="0 0 200 200" className="h-full w-full">
            <rect x="40" y="40" width="30" height="30" fill="white" rx="4"/>
            <rect x="80" y="40" width="30" height="30" fill="white" rx="4"/>
            <rect x="120" y="40" width="30" height="30" fill="white" rx="4"/>
            <rect x="40" y="80" width="30" height="30" fill="white" rx="4"/>
            <rect x="80" y="80" width="30" height="30" fill="white" rx="4"/>
            <rect x="120" y="80" width="30" height="30" fill="white" rx="4"/>
          </svg>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white dark:bg-slate-800 rounded-xl p-4 border border-gray-200 dark:border-gray-700">
        <div className="flex gap-2 overflow-x-auto">
          {[
            { id: 'upcoming', label: 'Upcoming', count: appointments.filter(a => isFuture(new Date(`${a.date} ${a.time}`)) && a.status !== 'cancelled').length },
            { id: 'past', label: 'Past', count: appointments.filter(a => isPast(new Date(`${a.date} ${a.time}`)) || a.status === 'completed').length },
            { id: 'cancelled', label: 'Cancelled', count: appointments.filter(a => a.status === 'cancelled').length }
          ].map(f => (
            <button
              key={f.id}
              onClick={() => setFilter(f.id)}
              className={`px-4 py-2 rounded-lg whitespace-nowrap transition-colors ${
                filter === f.id
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 dark:bg-slate-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-slate-600'
              }`}
            >
              {f.label} ({f.count})
            </button>
          ))}
        </div>
      </div>

      {/* Appointments List */}
      {filteredAppointments.length === 0 ? (
        <div className="bg-white dark:bg-slate-800 rounded-xl p-12 text-center border border-gray-200 dark:border-gray-700">
          {/* Medical illustration for empty state */}
          <div className="relative mb-6">
            <div className="absolute inset-0 bg-blue-500/10 rounded-full blur-3xl"></div>
            <div className="relative w-32 h-32 mx-auto bg-gradient-to-br from-blue-100 to-purple-100 dark:from-blue-900/30 dark:to-purple-900/30 rounded-full flex items-center justify-center">
              <Calendar className="w-16 h-16 text-blue-600 dark:text-blue-400" />
            </div>
          </div>
          <h3 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-2">
            No {filter} appointments
          </h3>
          <p className="text-gray-600 dark:text-gray-400 mb-6">
            Your scheduled consultations will appear here
          </p>
          <button className="inline-flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-colors font-semibold shadow-lg">
            <Calendar className="w-5 h-5" />
            Schedule Appointment
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredAppointments.map((apt, index) => {
            const aptDate = new Date(`${apt.date} ${apt.time}`);
            const isUpcoming = isFuture(aptDate);
            
            return (
              <motion.div
                key={apt.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                className="bg-white dark:bg-slate-800 rounded-xl p-6 border-2 border-gray-200 dark:border-gray-700 hover:shadow-lg transition-all"
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-start gap-4">
                    <div className={`p-3 rounded-lg ${
                      isUpcoming ? 'bg-blue-100 dark:bg-blue-950/20' : 'bg-gray-100 dark:bg-gray-800'
                    }`}>
                      <Calendar className={`w-6 h-6 ${isUpcoming ? 'text-blue-600' : 'text-gray-600'}`} />
                    </div>
                    <div>
                      <h3 className="text-lg font-bold text-gray-900 dark:text-gray-100 mb-1">
                        {apt.type?.charAt(0).toUpperCase() + apt.type?.slice(1)} Consultation
                      </h3>
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        with {apt.doctorName}
                      </p>
                    </div>
                  </div>
                  <span className={`px-3 py-1 rounded-full text-xs font-semibold border ${getStatusColor(apt.status)}`}>
                    {apt.status?.toUpperCase()}
                  </span>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-gray-600" />
                    <div>
                      <p className="text-xs text-gray-500">Date</p>
                      <p className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                        {format(aptDate, 'dd MMM yyyy')}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-gray-600" />
                    <div>
                      <p className="text-xs text-gray-500">Time</p>
                      <p className="text-sm font-semibold text-gray-900 dark:text-gray-100">{apt.time}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    {getLocationIcon(apt.location)}
                    <div>
                      <p className="text-xs text-gray-500">Location</p>
                      <p className="text-sm font-semibold text-gray-900 dark:text-gray-100">{apt.location}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <FileText className="w-4 h-4 text-gray-600" />
                    <div>
                      <p className="text-xs text-gray-500">ID</p>
                      <p className="text-sm font-mono font-semibold text-gray-900 dark:text-gray-100">
                        {apt.appointmentId?.slice(-6)}
                      </p>
                    </div>
                  </div>
                </div>

                {apt.notes && (
                  <div className="bg-gray-50 dark:bg-slate-900 rounded-lg p-3 mb-4">
                    <p className="text-xs text-gray-500 mb-1">Notes:</p>
                    <p className="text-sm text-gray-700 dark:text-gray-300">{apt.notes}</p>
                  </div>
                )}

                {isUpcoming && apt.status === 'scheduled' && (
                  <div className="flex gap-3">
                    <button
                      onClick={() => confirmAppointment(apt.id)}
                      className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                    >
                      <Check className="w-4 h-4" />
                      Confirm
                    </button>
                    <button
                      onClick={() => cancelAppointment(apt.id)}
                      className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
                    >
                      <X className="w-4 h-4" />
                      Cancel
                    </button>
                  </div>
                )}

                {isUpcoming && apt.status === 'confirmed' && (
                  <div className="bg-green-50 dark:bg-green-950/20 border border-green-200 dark:border-green-800 rounded-lg p-3">
                    <div className="flex items-center gap-2">
                      <Check className="w-5 h-5 text-green-600" />
                      <p className="text-sm font-semibold text-green-600">Appointment Confirmed</p>
                    </div>
                    <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">
                      Please arrive 10 minutes early
                    </p>
                  </div>
                )}
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
}
