import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { database } from '../firebase';
import { ref, set, onValue } from 'firebase/database';
import {
  X, Calendar, Clock, Video, MapPin, Phone, User, Mail,
  Check, AlertCircle, Plus, Search, Filter
} from 'lucide-react';
import { format, addDays, startOfDay, addMinutes, isBefore } from 'date-fns';

const APPOINTMENT_TYPES = [
  { id: 'consultation', label: 'General Consultation', duration: 30, icon: User, color: 'blue' },
  { id: 'followup', label: 'Follow-up', duration: 15, icon: Clock, color: 'green' },
  { id: 'video', label: 'Video Consultation', duration: 30, icon: Video, color: 'purple' },
  { id: 'emergency', label: 'Emergency', duration: 45, icon: AlertCircle, color: 'red' }
];

const TIME_SLOTS = [
  '09:00', '09:30', '10:00', '10:30', '11:00', '11:30',
  '12:00', '12:30', '14:00', '14:30', '15:00', '15:30',
  '16:00', '16:30', '17:00', '17:30', '18:00', '18:30'
];

export default function AppointmentScheduler({ patient, onClose, doctorInfo }) {
  const [selectedDate, setSelectedDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [selectedTime, setSelectedTime] = useState('');
  const [appointmentType, setAppointmentType] = useState('consultation');
  const [notes, setNotes] = useState('');
  const [location, setLocation] = useState('Clinic');
  const [bookedSlots, setBookedSlots] = useState([]);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    // Load booked slots for selected date
    const appointmentsRef = ref(database, `appointments/${selectedDate}`);
    const unsubscribe = onValue(appointmentsRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        const slots = Object.values(data).map(apt => apt.time);
        setBookedSlots(slots);
      } else {
        setBookedSlots([]);
      }
    });
    return () => unsubscribe();
  }, [selectedDate]);

  const scheduleAppointment = async () => {
    if (!selectedTime) {
      alert('Please select a time slot');
      return;
    }

    setSaving(true);
    try {
      const appointmentData = {
        patientId: patient.id,
        patientName: patient.name,
        patientEmail: patient.email,
        doctorName: doctorInfo?.name || 'Dr. Healthcare Provider',
        date: selectedDate,
        time: selectedTime,
        type: appointmentType,
        location: location,
        notes: notes,
        status: 'scheduled',
        createdAt: Date.now(),
        appointmentId: `APT${Date.now()}`
      };

      // Save to appointments collection
      const appointmentRef = ref(database, `appointments/${selectedDate}/${Date.now()}`);
      await set(appointmentRef, appointmentData);

      // Save to patient's appointments
      const patientAppointmentRef = ref(database, `patient_appointments/${patient.id}/${Date.now()}`);
      await set(patientAppointmentRef, appointmentData);

      // Send notification to patient
      const messageRef = ref(database, `doctor_messages/${patient.id}/${Date.now()}`);
      await set(messageRef, {
        message: `📅 Appointment Scheduled\n\nType: ${APPOINTMENT_TYPES.find(t => t.id === appointmentType)?.label}\nDate: ${format(new Date(selectedDate), 'dd MMM yyyy')}\nTime: ${selectedTime}\nLocation: ${location}\n\n${notes ? `Notes: ${notes}` : 'Please arrive 10 minutes early.'}`,
        timestamp: Date.now(),
        from: 'doctor',
        read: false,
        priority: 'high',
        category: 'appointment',
        doctorName: doctorInfo?.name || 'Dr. Healthcare Provider'
      });

      alert('✅ Appointment scheduled successfully!');
      onClose();
    } catch (error) {
      alert('❌ Failed to schedule appointment');
    } finally {
      setSaving(false);
    }
  };

  const selectedType = APPOINTMENT_TYPES.find(t => t.id === appointmentType);

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-[60] p-4" onClick={onClose}>
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-white dark:bg-slate-800 rounded-xl max-w-4xl w-full max-h-[90vh] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-600 to-purple-600 p-6 text-white">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold flex items-center gap-2">
                <Calendar className="w-7 h-7" />
                Schedule Appointment
              </h2>
              <p className="text-blue-100 mt-1">For: {patient.name}</p>
            </div>
            <button onClick={onClose} className="p-2 hover:bg-white/20 rounded-lg transition-colors">
              <X className="w-6 h-6" />
            </button>
          </div>
        </div>

        <div className="p-6 overflow-y-auto max-h-[calc(90vh-200px)]">
          {/* Appointment Type */}
          <div className="mb-6">
            <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">
              Appointment Type
            </label>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {APPOINTMENT_TYPES.map(type => (
                <button
                  key={type.id}
                  onClick={() => setAppointmentType(type.id)}
                  className={`p-4 rounded-lg border-2 transition-all ${
                    appointmentType === type.id
                      ? `border-${type.color}-600 bg-${type.color}-50 dark:bg-${type.color}-950/20`
                      : 'border-gray-200 dark:border-gray-700 hover:border-gray-300'
                  }`}
                >
                  <type.icon className={`w-6 h-6 mx-auto mb-2 text-${type.color}-600`} />
                  <p className="text-sm font-semibold text-gray-900 dark:text-gray-100">{type.label}</p>
                  <p className="text-xs text-gray-500 mt-1">{type.duration} min</p>
                </button>
              ))}
            </div>
          </div>

          {/* Date Selection */}
          <div className="mb-6">
            <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">
              Select Date
            </label>
            <div className="grid grid-cols-7 gap-2">
              {[...Array(14)].map((_, i) => {
                const date = addDays(new Date(), i);
                const dateStr = format(date, 'yyyy-MM-dd');
                const isSelected = selectedDate === dateStr;
                const isPast = isBefore(date, startOfDay(new Date()));
                
                return (
                  <button
                    key={i}
                    onClick={() => !isPast && setSelectedDate(dateStr)}
                    disabled={isPast}
                    className={`p-3 rounded-lg border-2 transition-all ${
                      isSelected
                        ? 'border-blue-600 bg-blue-50 dark:bg-blue-950/20'
                        : isPast
                        ? 'border-gray-200 dark:border-gray-700 opacity-50 cursor-not-allowed'
                        : 'border-gray-200 dark:border-gray-700 hover:border-blue-300'
                    }`}
                  >
                    <p className="text-xs text-gray-500">{format(date, 'EEE')}</p>
                    <p className="text-lg font-bold text-gray-900 dark:text-gray-100">{format(date, 'd')}</p>
                    <p className="text-xs text-gray-500">{format(date, 'MMM')}</p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Time Slots */}
          <div className="mb-6">
            <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">
              Select Time Slot
            </label>
            <div className="grid grid-cols-4 md:grid-cols-6 gap-2">
              {TIME_SLOTS.map(time => {
                const isBooked = bookedSlots.includes(time);
                const isSelected = selectedTime === time;
                
                return (
                  <button
                    key={time}
                    onClick={() => !isBooked && setSelectedTime(time)}
                    disabled={isBooked}
                    className={`p-3 rounded-lg border-2 transition-all ${
                      isSelected
                        ? 'border-green-600 bg-green-50 dark:bg-green-950/20'
                        : isBooked
                        ? 'border-gray-200 dark:border-gray-700 opacity-50 cursor-not-allowed bg-gray-100 dark:bg-gray-800'
                        : 'border-gray-200 dark:border-gray-700 hover:border-green-300'
                    }`}
                  >
                    <Clock className={`w-4 h-4 mx-auto mb-1 ${isBooked ? 'text-gray-400' : 'text-gray-600'}`} />
                    <p className="text-sm font-semibold text-gray-900 dark:text-gray-100">{time}</p>
                    {isBooked && <p className="text-xs text-red-600 mt-1">Booked</p>}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Location */}
          <div className="mb-6">
            <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
              Location
            </label>
            <div className="flex gap-3">
              <button
                onClick={() => setLocation('Clinic')}
                className={`flex-1 p-3 rounded-lg border-2 transition-all ${
                  location === 'Clinic'
                    ? 'border-blue-600 bg-blue-50 dark:bg-blue-950/20'
                    : 'border-gray-200 dark:border-gray-700'
                }`}
              >
                <MapPin className="w-5 h-5 mx-auto mb-1 text-blue-600" />
                <p className="text-sm font-semibold">Clinic</p>
              </button>
              <button
                onClick={() => setLocation('Video Call')}
                className={`flex-1 p-3 rounded-lg border-2 transition-all ${
                  location === 'Video Call'
                    ? 'border-purple-600 bg-purple-50 dark:bg-purple-950/20'
                    : 'border-gray-200 dark:border-gray-700'
                }`}
              >
                <Video className="w-5 h-5 mx-auto mb-1 text-purple-600" />
                <p className="text-sm font-semibold">Video Call</p>
              </button>
              <button
                onClick={() => setLocation('Phone Call')}
                className={`flex-1 p-3 rounded-lg border-2 transition-all ${
                  location === 'Phone Call'
                    ? 'border-green-600 bg-green-50 dark:bg-green-950/20'
                    : 'border-gray-200 dark:border-gray-700'
                }`}
              >
                <Phone className="w-5 h-5 mx-auto mb-1 text-green-600" />
                <p className="text-sm font-semibold">Phone Call</p>
              </button>
            </div>
          </div>

          {/* Notes */}
          <div className="mb-6">
            <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
              Notes (Optional)
            </label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Add any special instructions or notes..."
              className="w-full h-24 p-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-slate-900 text-gray-900 dark:text-gray-100 resize-none focus:ring-2 focus:ring-blue-600 focus:border-transparent"
            />
          </div>

          {/* Summary */}
          {selectedTime && (
            <div className="bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-950/20 dark:to-purple-950/20 rounded-lg p-4 border border-blue-200 dark:border-blue-800">
              <h4 className="font-semibold text-gray-900 dark:text-gray-100 mb-3">Appointment Summary</h4>
              <div className="space-y-2 text-sm">
                <div className="flex items-center gap-2">
                  <User className="w-4 h-4 text-gray-600" />
                  <span className="text-gray-600 dark:text-gray-400">Patient:</span>
                  <span className="font-semibold text-gray-900 dark:text-gray-100">{patient.name}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-gray-600" />
                  <span className="text-gray-600 dark:text-gray-400">Date:</span>
                  <span className="font-semibold text-gray-900 dark:text-gray-100">
                    {format(new Date(selectedDate), 'EEEE, dd MMMM yyyy')}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-gray-600" />
                  <span className="text-gray-600 dark:text-gray-400">Time:</span>
                  <span className="font-semibold text-gray-900 dark:text-gray-100">{selectedTime}</span>
                </div>
                <div className="flex items-center gap-2">
                  <selectedType.icon className="w-4 h-4 text-gray-600" />
                  <span className="text-gray-600 dark:text-gray-400">Type:</span>
                  <span className="font-semibold text-gray-900 dark:text-gray-100">{selectedType.label}</span>
                </div>
                <div className="flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-gray-600" />
                  <span className="text-gray-600 dark:text-gray-400">Location:</span>
                  <span className="font-semibold text-gray-900 dark:text-gray-100">{location}</span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="border-t border-gray-200 dark:border-gray-700 p-6 bg-gray-50 dark:bg-slate-900">
          <div className="flex gap-3">
            <button
              onClick={onClose}
              className="flex-1 px-6 py-3 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-100 dark:hover:bg-slate-700 transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={scheduleAppointment}
              disabled={!selectedTime || saving}
              className="flex-1 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              <Check className="w-5 h-5" />
              {saving ? 'Scheduling...' : 'Schedule Appointment'}
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
