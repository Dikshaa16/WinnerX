import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { database } from '../firebase';
import { ref, set } from 'firebase/database';
import {
  X, Plus, Trash2, FileText, Pill, Clock, AlertCircle, Download,
  Search, Calendar, User, Phone, Mail, Printer, Send
} from 'lucide-react';
import { format } from 'date-fns';

// Common Indian medicines database
const INDIAN_MEDICINES = [
  { name: 'Paracetamol 500mg', category: 'Analgesic', common: true },
  { name: 'Amoxicillin 500mg', category: 'Antibiotic', common: true },
  { name: 'Metformin 500mg', category: 'Antidiabetic', common: true },
  { name: 'Amlodipine 5mg', category: 'Antihypertensive', common: true },
  { name: 'Atorvastatin 10mg', category: 'Statin', common: true },
  { name: 'Omeprazole 20mg', category: 'PPI', common: true },
  { name: 'Aspirin 75mg', category: 'Antiplatelet', common: true },
  { name: 'Clopidogrel 75mg', category: 'Antiplatelet', common: true },
  { name: 'Losartan 50mg', category: 'Antihypertensive', common: true },
  { name: 'Levothyroxine 50mcg', category: 'Thyroid', common: true },
  { name: 'Azithromycin 500mg', category: 'Antibiotic', common: false },
  { name: 'Ciprofloxacin 500mg', category: 'Antibiotic', common: false },
  { name: 'Pantoprazole 40mg', category: 'PPI', common: false },
  { name: 'Glimepiride 2mg', category: 'Antidiabetic', common: false },
  { name: 'Insulin Glargine', category: 'Insulin', common: false }
];

const DOSAGE_FREQUENCIES = [
  'Once daily (OD)',
  'Twice daily (BD)',
  'Three times daily (TDS)',
  'Four times daily (QID)',
  'Every 6 hours',
  'Every 8 hours',
  'Every 12 hours',
  'As needed (SOS)',
  'Before meals (AC)',
  'After meals (PC)',
  'At bedtime (HS)'
];

const DURATIONS = [
  '3 days',
  '5 days',
  '7 days',
  '10 days',
  '14 days',
  '21 days',
  '30 days',
  '60 days',
  '90 days',
  'Continuous'
];

export default function PrescriptionManager({ patient, onClose, doctorInfo }) {
  const [medications, setMedications] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [diagnosis, setDiagnosis] = useState('');
  const [instructions, setInstructions] = useState('');
  const [followUpDate, setFollowUpDate] = useState('');
  const [saving, setSaving] = useState(false);

  const addMedication = () => {
    setMedications([...medications, {
      id: Date.now(),
      medicine: '',
      dosage: '',
      frequency: 'Twice daily (BD)',
      duration: '7 days',
      instructions: 'After meals'
    }]);
  };

  const updateMedication = (id, field, value) => {
    setMedications(medications.map(med => 
      med.id === id ? { ...med, [field]: value } : med
    ));
  };

  const removeMedication = (id) => {
    setMedications(medications.filter(med => med.id !== id));
  };

  const savePrescription = async () => {
    if (medications.length === 0) {
      alert('Please add at least one medication');
      return;
    }

    setSaving(true);
    try {
      const prescriptionData = {
        patientId: patient.id,
        patientName: patient.name,
        patientEmail: patient.email,
        doctorName: doctorInfo?.name || 'Dr. Healthcare Provider',
        doctorQualification: doctorInfo?.qualification || 'MBBS, MD',
        doctorRegistration: doctorInfo?.registration || 'MCI-12345',
        diagnosis,
        medications,
        instructions,
        followUpDate,
        prescribedDate: Date.now(),
        prescriptionNumber: `RX${Date.now()}`
      };

      const prescriptionRef = ref(database, `prescriptions/${patient.id}/${Date.now()}`);
      await set(prescriptionRef, prescriptionData);

      // Also send as message to patient
      const messageRef = ref(database, `doctor_messages/${patient.id}/${Date.now()}`);
      await set(messageRef, {
        message: `New prescription issued.\n\nDiagnosis: ${diagnosis}\n\nMedications:\n${medications.map((m, i) => 
          `${i + 1}. ${m.medicine} - ${m.dosage}\n   ${m.frequency}, ${m.duration}\n   ${m.instructions}`
        ).join('\n\n')}\n\nInstructions: ${instructions}\n\nFollow-up: ${followUpDate || 'As needed'}`,
        timestamp: Date.now(),
        from: 'doctor',
        read: false,
        priority: 'high',
        category: 'prescription',
        doctorName: doctorInfo?.name || 'Dr. Healthcare Provider'
      });

      alert('✅ Prescription saved and sent to patient!');
      onClose();
    } catch (error) {
      alert('❌ Failed to save prescription');
    } finally {
      setSaving(false);
    }
  };

  const downloadPrescription = () => {
    const prescriptionText = `
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
              MEDICAL PRESCRIPTION
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Doctor: ${doctorInfo?.name || 'Dr. Healthcare Provider'}
Qualification: ${doctorInfo?.qualification || 'MBBS, MD'}
Registration: ${doctorInfo?.registration || 'MCI-12345'}
Date: ${format(new Date(), 'dd/MM/yyyy')}

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

PATIENT DETAILS:
Name: ${patient.name}
Email: ${patient.email}
Device ID: ${patient.id}

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

DIAGNOSIS:
${diagnosis || 'Not specified'}

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

MEDICATIONS:

${medications.map((med, i) => `
${i + 1}. ${med.medicine}
   Dosage: ${med.dosage}
   Frequency: ${med.frequency}
   Duration: ${med.duration}
   Instructions: ${med.instructions}
`).join('\n')}

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

GENERAL INSTRUCTIONS:
${instructions || 'Follow medication schedule as prescribed'}

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

FOLLOW-UP:
${followUpDate ? format(new Date(followUpDate), 'dd/MM/yyyy') : 'As needed'}

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Doctor's Signature: _____________________

This is a computer-generated prescription.
For queries, contact your healthcare provider.

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
    `.trim();

    const blob = new Blob([prescriptionText], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Prescription_${patient.name.replace(/\s+/g, '_')}_${format(new Date(), 'yyyy-MM-dd')}.txt`;
    a.click();
  };

  const filteredMedicines = INDIAN_MEDICINES.filter(med =>
    med.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    med.category.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-[60] p-4" onClick={onClose}>
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-white dark:bg-slate-800 rounded-xl max-w-5xl w-full max-h-[90vh] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-purple-600 to-pink-600 p-6 text-white">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold flex items-center gap-2">
                <FileText className="w-7 h-7" />
                Digital Prescription
              </h2>
              <p className="text-purple-100 mt-1">For: {patient.name}</p>
            </div>
            <button onClick={onClose} className="p-2 hover:bg-white/20 rounded-lg transition-colors">
              <X className="w-6 h-6" />
            </button>
          </div>
        </div>

        <div className="p-6 overflow-y-auto max-h-[calc(90vh-200px)]">
          {/* Patient Info */}
          <div className="bg-gray-50 dark:bg-slate-900 rounded-lg p-4 mb-6 grid grid-cols-3 gap-4">
            <div className="flex items-center gap-2">
              <User className="w-4 h-4 text-gray-600" />
              <div>
                <p className="text-xs text-gray-500">Patient</p>
                <p className="font-semibold text-gray-900 dark:text-gray-100">{patient.name}</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Mail className="w-4 h-4 text-gray-600" />
              <div>
                <p className="text-xs text-gray-500">Email</p>
                <p className="font-semibold text-gray-900 dark:text-gray-100 text-sm">{patient.email}</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4 text-gray-600" />
              <div>
                <p className="text-xs text-gray-500">Date</p>
                <p className="font-semibold text-gray-900 dark:text-gray-100">{format(new Date(), 'dd/MM/yyyy')}</p>
              </div>
            </div>
          </div>

          {/* Diagnosis */}
          <div className="mb-6">
            <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
              Diagnosis / Chief Complaint
            </label>
            <textarea
              value={diagnosis}
              onChange={(e) => setDiagnosis(e.target.value)}
              placeholder="Enter diagnosis or chief complaint..."
              className="w-full h-20 p-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-slate-900 text-gray-900 dark:text-gray-100 resize-none focus:ring-2 focus:ring-purple-600 focus:border-transparent"
            />
          </div>

          {/* Medications */}
          <div className="mb-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-gray-900 dark:text-gray-100">Medications (Rx)</h3>
              <button
                onClick={addMedication}
                className="flex items-center gap-2 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
              >
                <Plus className="w-4 h-4" />
                Add Medicine
              </button>
            </div>

            {medications.length === 0 ? (
              <div className="text-center py-12 bg-gray-50 dark:bg-slate-900 rounded-lg border-2 border-dashed border-gray-300 dark:border-gray-700">
                <Pill className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                <p className="text-gray-600 dark:text-gray-400">No medications added yet</p>
                <p className="text-sm text-gray-500 mt-1">Click "Add Medicine" to start</p>
              </div>
            ) : (
              <div className="space-y-4">
                {medications.map((med, index) => (
                  <div key={med.id} className="bg-gray-50 dark:bg-slate-900 rounded-lg p-4 border border-gray-200 dark:border-gray-700">
                    <div className="flex items-start justify-between mb-3">
                      <span className="text-sm font-semibold text-purple-600">Medicine #{index + 1}</span>
                      <button
                        onClick={() => removeMedication(med.id)}
                        className="p-1 hover:bg-red-100 dark:hover:bg-red-950/20 rounded transition-colors"
                      >
                        <Trash2 className="w-4 h-4 text-red-600" />
                      </button>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-3">
                      <div className="col-span-2">
                        <label className="block text-xs text-gray-600 dark:text-gray-400 mb-1">Medicine Name</label>
                        <input
                          type="text"
                          value={med.medicine}
                          onChange={(e) => updateMedication(med.id, 'medicine', e.target.value)}
                          list={`medicines-${med.id}`}
                          placeholder="Search or type medicine name..."
                          className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-slate-800 text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-purple-600"
                        />
                        <datalist id={`medicines-${med.id}`}>
                          {INDIAN_MEDICINES.map((medicine, i) => (
                            <option key={i} value={medicine.name} />
                          ))}
                        </datalist>
                      </div>

                      <div>
                        <label className="block text-xs text-gray-600 dark:text-gray-400 mb-1">Dosage</label>
                        <input
                          type="text"
                          value={med.dosage}
                          onChange={(e) => updateMedication(med.id, 'dosage', e.target.value)}
                          placeholder="e.g., 1 tablet"
                          className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-slate-800 text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-purple-600"
                        />
                      </div>

                      <div>
                        <label className="block text-xs text-gray-600 dark:text-gray-400 mb-1">Frequency</label>
                        <select
                          value={med.frequency}
                          onChange={(e) => updateMedication(med.id, 'frequency', e.target.value)}
                          className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-slate-800 text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-purple-600"
                        >
                          {DOSAGE_FREQUENCIES.map((freq, i) => (
                            <option key={i} value={freq}>{freq}</option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="block text-xs text-gray-600 dark:text-gray-400 mb-1">Duration</label>
                        <select
                          value={med.duration}
                          onChange={(e) => updateMedication(med.id, 'duration', e.target.value)}
                          className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-slate-800 text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-purple-600"
                        >
                          {DURATIONS.map((dur, i) => (
                            <option key={i} value={dur}>{dur}</option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="block text-xs text-gray-600 dark:text-gray-400 mb-1">Instructions</label>
                        <input
                          type="text"
                          value={med.instructions}
                          onChange={(e) => updateMedication(med.id, 'instructions', e.target.value)}
                          placeholder="e.g., After meals"
                          className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-slate-800 text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-purple-600"
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* General Instructions */}
          <div className="mb-6">
            <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
              General Instructions
            </label>
            <textarea
              value={instructions}
              onChange={(e) => setInstructions(e.target.value)}
              placeholder="Additional instructions for the patient..."
              className="w-full h-24 p-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-slate-900 text-gray-900 dark:text-gray-100 resize-none focus:ring-2 focus:ring-purple-600 focus:border-transparent"
            />
          </div>

          {/* Follow-up Date */}
          <div className="mb-6">
            <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
              Follow-up Date (Optional)
            </label>
            <input
              type="date"
              value={followUpDate}
              onChange={(e) => setFollowUpDate(e.target.value)}
              min={format(new Date(), 'yyyy-MM-dd')}
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-slate-900 text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-purple-600"
            />
          </div>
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
              onClick={downloadPrescription}
              disabled={medications.length === 0}
              className="flex-1 px-6 py-3 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              <Download className="w-5 h-5" />
              Download
            </button>
            <button
              onClick={savePrescription}
              disabled={medications.length === 0 || saving}
              className="flex-1 px-6 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              <Send className="w-5 h-5" />
              {saving ? 'Saving...' : 'Save & Send'}
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
