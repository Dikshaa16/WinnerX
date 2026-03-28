import React, { useState, useEffect } from 'react';
import { database, auth } from '../firebase';
import { ref, onValue } from 'firebase/database';
import {
  Calendar, Clock, Video, MapPin, Phone, User, ChevronLeft, ChevronRight,
  Filter, Search, Check, X, AlertCircle, Plus
} from 'lucide-react';
import { format, addDays, startOfWeek, endOfWeek, isSameDay, parseISO } from 'date-fns';
import AppointmentScheduler from './AppointmentScheduler';

export default function DoctorCalendar({ patients }) {
  const [appointments, setAppointments] = useState([]);
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [viewMode, setViewMode] = useState('week'); // week, day, month
  const [filterType, setFilterType] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [showScheduler, setShowScheduler] = useState(false);
  const [selectedPatient, setSelectedPatient] = useState(null);

  useEffect(() => {
    loadAppointments();
  }, []);

  const loadAppointments = () => {
    const appointmentsRef = ref(database, 'appointments');
    onValue(appointmentsRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        const allAppointments = [];
        Object.keys(data).forEach(date => {
          Object.values(data[date]).forEach(apt => {
            allAppointments.push({ ...apt, date });
          });
        });
        setAppointments(allAppointments);
      }
    });
  };

  const getWeekDays = () => {
    const start = startOfWeek(selectedDate, { weekStartsOn: 1 });
    return [...Array(7)].map((_, i) => addDays(start, i));
  };

  const getAppointmentsForDate = (date) => {
    const dateStr = format(date, 'yyyy-MM-dd');
    return appointments.filter(apt => {
      const matchesDate = apt.date === dateStr;
      const matchesType = filterType === 'all' || apt.type === filterType;
      const matchesSearch = apt.patientName?.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesDate && matchesType && matchesSearch;
    });
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'scheduled': return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'completed': return 'bg-green-100 text-green-800 border-green-200';
      case 'cancelled': return 'bg-red-100 text-red-800 border-red-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getTypeIcon = (type) => {
    switch (type) {
      case 'video': return <Video className="w-4 h-4" />;
      case 'consultation': return <User className="w-4 h-4" />;
      case 'followup': return <Clock className="w-4 h-4" />;
      case 'emergency': return <AlertCircle className="w-4 h-4" />;
      default: return <Calendar className="w-4 h-4" />;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
            <Calendar className="w-7 h-7 text-blue-600" />
            Calendar & Appointments
          </h2>
          <p className="text-slate-600 dark:text-slate-400 mt-1">Manage your schedule and appointments</p>
        </div>
        <button
          onClick={() => {
            if (patients.length > 0) {
              setSelectedPatient(patients[0]);
              setShowScheduler(true);
            } else {
              alert('Please add a patient first to schedule appointments.');
            }
          }}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2 shadow-sm"
        >
          <Plus className="w-5 h-5" />
          New Appointment
        </button>
      </div>

      {/* Controls */}
      <div className="bg-white dark:bg-slate-800 rounded-xl p-4 border border-slate-200 dark:border-slate-700 shadow-sm">
        <div className="flex flex-col lg:flex-row gap-4">
          {/* Date Navigation */}
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSelectedDate(addDays(selectedDate, -7))}
              className="p-2 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg transition-colors"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <div className="text-center min-w-[200px]">
              <p className="font-bold text-slate-900 dark:text-slate-100">
                {format(selectedDate, 'MMMM yyyy')}
              </p>
              <p className="text-sm text-slate-600 dark:text-slate-400">
                Week {format(selectedDate, 'w')}
              </p>
            </div>
            <button
              onClick={() => setSelectedDate(addDays(selectedDate, 7))}
              className="p-2 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg transition-colors"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
            <button
              onClick={() => setSelectedDate(new Date())}
              className="px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm"
            >
              Today
            </button>
          </div>

          {/* Search & Filter */}
          <div className="flex-1 flex gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="text"
                placeholder="Search patients..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 text-sm"
              />
            </div>
            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
              className="px-4 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 text-sm"
            >
              <option value="all">All Types</option>
              <option value="consultation">Consultation</option>
              <option value="followup">Follow-up</option>
              <option value="video">Video Call</option>
              <option value="emergency">Emergency</option>
            </select>
          </div>
        </div>
      </div>

      {/* Week View */}
      <div className="grid grid-cols-1 lg:grid-cols-7 gap-4">
        {getWeekDays().map((day, index) => {
          const dayAppointments = getAppointmentsForDate(day);
          const isToday = isSameDay(day, new Date());
          
          return (
            <div
              key={index}
              className={`bg-white dark:bg-slate-800 rounded-xl border-2 overflow-hidden ${
                isToday
                  ? 'border-blue-600 shadow-lg'
                  : 'border-slate-200 dark:border-slate-700 shadow-sm'
              }`}
            >
              {/* Day Header */}
              <div className={`p-3 text-center ${
                isToday
                  ? 'bg-blue-600 text-white'
                  : 'bg-slate-50 dark:bg-slate-900'
              }`}>
                <p className="text-xs font-medium opacity-80">{format(day, 'EEE')}</p>
                <p className="text-2xl font-bold">{format(day, 'd')}</p>
                <p className="text-xs opacity-80">{format(day, 'MMM')}</p>
              </div>

              {/* Appointments */}
              <div className="p-2 space-y-2 min-h-[200px]">
                {dayAppointments.length > 0 ? (
                  dayAppointments.map((apt, idx) => (
                    <div
                      key={idx}
                      className={`p-2 rounded-lg border ${getStatusColor(apt.status)} cursor-pointer hover:shadow-md transition-shadow`}
                    >
                      <div className="flex items-start gap-2 mb-1">
                        {getTypeIcon(apt.type)}
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-semibold truncate">{apt.patientName}</p>
                          <p className="text-xs opacity-80 flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            {apt.time}
                          </p>
                        </div>
                      </div>
                      {apt.location && (
                        <p className="text-xs opacity-70 flex items-center gap-1 mt-1">
                          <MapPin className="w-3 h-3" />
                          {apt.location}
                        </p>
                      )}
                    </div>
                  ))
                ) : (
                  <div className="flex items-center justify-center h-full text-slate-400">
                    <p className="text-xs">No appointments</p>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Stats Summary */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-slate-800 rounded-xl p-4 border border-slate-200 dark:border-slate-700 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-100 dark:bg-blue-950/30 rounded-lg flex items-center justify-center">
              <Calendar className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-slate-900 dark:text-slate-100">
                {appointments.filter(a => a.status === 'scheduled').length}
              </p>
              <p className="text-xs text-slate-600 dark:text-slate-400">Scheduled</p>
            </div>
          </div>
        </div>
        <div className="bg-white dark:bg-slate-800 rounded-xl p-4 border border-slate-200 dark:border-slate-700 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-green-100 dark:bg-green-950/30 rounded-lg flex items-center justify-center">
              <Check className="w-5 h-5 text-green-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-slate-900 dark:text-slate-100">
                {appointments.filter(a => a.status === 'completed').length}
              </p>
              <p className="text-xs text-slate-600 dark:text-slate-400">Completed</p>
            </div>
          </div>
        </div>
        <div className="bg-white dark:bg-slate-800 rounded-xl p-4 border border-slate-200 dark:border-slate-700 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-red-100 dark:bg-red-950/30 rounded-lg flex items-center justify-center">
              <X className="w-5 h-5 text-red-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-slate-900 dark:text-slate-100">
                {appointments.filter(a => a.status === 'cancelled').length}
              </p>
              <p className="text-xs text-slate-600 dark:text-slate-400">Cancelled</p>
            </div>
          </div>
        </div>
        <div className="bg-white dark:bg-slate-800 rounded-xl p-4 border border-slate-200 dark:border-slate-700 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-purple-100 dark:bg-purple-950/30 rounded-lg flex items-center justify-center">
              <Video className="w-5 h-5 text-purple-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-slate-900 dark:text-slate-100">
                {appointments.filter(a => a.type === 'video').length}
              </p>
              <p className="text-xs text-slate-600 dark:text-slate-400">Video Calls</p>
            </div>
          </div>
        </div>
      </div>

      {/* Appointment Scheduler Modal */}
      {showScheduler && selectedPatient && (
        <AppointmentScheduler
          patient={selectedPatient}
          onClose={() => {
            setShowScheduler(false);
            setSelectedPatient(null);
          }}
          doctorInfo={{ name: auth.currentUser?.email?.split('@')[0] || 'Doctor' }}
        />
      )}
    </div>
  );
}
