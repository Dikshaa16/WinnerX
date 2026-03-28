import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { database } from '../firebase';
import { ref, set } from 'firebase/database';
import {
  Send, X, Clock, Star, AlertCircle, FileText, Calendar, Users,
  Zap, MessageSquare, CheckSquare, Paperclip, Smile
} from 'lucide-react';

const MESSAGE_TEMPLATES = [
  {
    id: 'medication_reminder',
    title: 'Medication Reminder',
    category: 'prescription',
    priority: 'high',
    content: 'Please remember to take your prescribed medication as directed. If you experience any side effects, contact me immediately.'
  },
  {
    id: 'test_results',
    title: 'Test Results Available',
    category: 'test_results',
    priority: 'normal',
    content: 'Your recent test results are now available. Overall, the results look good. Please schedule a follow-up appointment to discuss in detail.'
  },
  {
    id: 'appointment_reminder',
    title: 'Appointment Reminder',
    category: 'appointment',
    priority: 'normal',
    content: 'This is a reminder about your upcoming appointment. Please arrive 15 minutes early and bring your insurance card and ID.'
  },
  {
    id: 'urgent_followup',
    title: 'Urgent Follow-up Required',
    category: 'follow_up',
    priority: 'urgent',
    content: 'Your recent health readings require immediate attention. Please contact the clinic as soon as possible to schedule an urgent consultation.'
  },
  {
    id: 'lifestyle_advice',
    title: 'Lifestyle Recommendations',
    category: 'general',
    priority: 'normal',
    content: 'Based on your recent health data, I recommend: 1) Regular exercise (30 min daily), 2) Balanced diet, 3) Adequate sleep (7-8 hours). Keep up the good work!'
  }
];

export default function AdvancedMessagingSystem({ patient, onClose, onSent }) {
  const [message, setMessage] = useState('');
  const [priority, setPriority] = useState('normal');
  const [category, setCategory] = useState('general');
  const [scheduleFor, setScheduleFor] = useState('');
  const [sending, setSending] = useState(false);
  const [showTemplates, setShowTemplates] = useState(false);

  const applyTemplate = (template) => {
    setMessage(template.content);
    setCategory(template.category);
    setPriority(template.priority);
    setShowTemplates(false);
  };

  const sendMessage = async () => {
    if (!message.trim()) return;
    
    setSending(true);
    try {
      const timestamp = scheduleFor ? new Date(scheduleFor).getTime() : Date.now();
      const messageRef = ref(database, `doctor_messages/${patient.id}/${timestamp}`);
      
      await set(messageRef, {
        message: message,
        timestamp: timestamp,
        from: 'doctor',
        read: false,
        priority: priority,
        category: category,
        doctorName: 'Healthcare Provider',
        scheduled: !!scheduleFor,
        starred: false,
        archived: false
      });
      
      setMessage('');
      setPriority('normal');
      setCategory('general');
      setScheduleFor('');
      
      if (onSent) onSent();
      alert(`✅ Message ${scheduleFor ? 'scheduled' : 'sent'} successfully!`);
      onClose();
    } catch (error) {
      alert('❌ Failed to send message');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-[60] p-4" onClick={onClose}>
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-white dark:bg-slate-800 rounded-xl max-w-4xl w-full max-h-[90vh] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-green-600 to-teal-600 p-6 text-white">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold">Send Message</h2>
              <p className="text-green-100 mt-1">To: {patient.name} ({patient.email})</p>
            </div>
            <button onClick={onClose} className="p-2 hover:bg-white/20 rounded-lg transition-colors">
              <X className="w-6 h-6" />
            </button>
          </div>
        </div>

        <div className="p-6 overflow-y-auto max-h-[calc(90vh-200px)]">
          {/* Quick Templates */}
          <div className="mb-6">
            <button
              onClick={() => setShowTemplates(!showTemplates)}
              className="flex items-center gap-2 px-4 py-2 bg-purple-100 dark:bg-purple-950/20 text-purple-600 rounded-lg hover:bg-purple-200 dark:hover:bg-purple-950/40 transition-colors"
            >
              <Zap className="w-4 h-4" />
              Quick Templates
            </button>
            
            {showTemplates && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-3 grid grid-cols-1 md:grid-cols-2 gap-3"
              >
                {MESSAGE_TEMPLATES.map(template => (
                  <button
                    key={template.id}
                    onClick={() => applyTemplate(template)}
                    className="text-left p-4 bg-gray-50 dark:bg-slate-900 rounded-lg border border-gray-200 dark:border-gray-700 hover:border-purple-500 transition-colors"
                  >
                    <div className="flex items-center gap-2 mb-2">
                      <MessageSquare className="w-4 h-4 text-purple-600" />
                      <span className="font-semibold text-sm text-gray-900 dark:text-gray-100">{template.title}</span>
                    </div>
                    <p className="text-xs text-gray-600 dark:text-gray-400 line-clamp-2">{template.content}</p>
                  </button>
                ))}
              </motion.div>
            )}
          </div>

          {/* Message Options */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            {/* Priority */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                Priority Level
              </label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
                className="w-full px-4 py-2 bg-gray-50 dark:bg-slate-900 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-green-600 focus:border-transparent"
              >
                <option value="normal">Normal</option>
                <option value="high">High Priority</option>
                <option value="urgent">🚨 Urgent</option>
              </select>
            </div>

            {/* Category */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-4 py-2 bg-gray-50 dark:bg-slate-900 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-green-600 focus:border-transparent"
              >
                <option value="general">General</option>
                <option value="prescription">Prescription</option>
                <option value="appointment">Appointment</option>
                <option value="test_results">Test Results</option>
                <option value="follow_up">Follow-up</option>
              </select>
            </div>

            {/* Schedule */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                Schedule (Optional)
              </label>
              <input
                type="datetime-local"
                value={scheduleFor}
                onChange={(e) => setScheduleFor(e.target.value)}
                className="w-full px-4 py-2 bg-gray-50 dark:bg-slate-900 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-green-600 focus:border-transparent"
              />
            </div>
          </div>

          {/* Message Textarea */}
          <div className="mb-6">
            <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
              Message Content
            </label>
            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Type your message here..."
              className="w-full h-48 p-4 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-slate-900 text-gray-900 dark:text-gray-100 resize-none focus:ring-2 focus:ring-green-600 focus:border-transparent"
            />
            <div className="flex items-center justify-between mt-2">
              <span className="text-sm text-gray-500">{message.length} characters</span>
              <div className="flex items-center gap-2">
                <button className="p-2 hover:bg-gray-100 dark:hover:bg-slate-700 rounded-lg transition-colors">
                  <Paperclip className="w-5 h-5 text-gray-600 dark:text-gray-400" />
                </button>
                <button className="p-2 hover:bg-gray-100 dark:hover:bg-slate-700 rounded-lg transition-colors">
                  <Smile className="w-5 h-5 text-gray-600 dark:text-gray-400" />
                </button>
              </div>
            </div>
          </div>

          {/* Preview */}
          {message && (
            <div className="mb-6 p-4 bg-gradient-to-r from-green-50 to-teal-50 dark:from-green-950/20 dark:to-teal-950/20 rounded-lg border border-green-200 dark:border-green-800">
              <h4 className="text-sm font-semibold text-gray-900 dark:text-gray-100 mb-2">Preview</h4>
              <div className="bg-white dark:bg-slate-800 rounded-lg p-4 border-l-4 border-green-600">
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase">{category.replace('_', ' ')}</span>
                  {priority !== 'normal' && (
                    <span className={`text-xs px-2 py-0.5 rounded-full font-semibold ${
                      priority === 'urgent' ? 'bg-red-100 text-red-600' : 'bg-orange-100 text-orange-600'
                    }`}>
                      {priority.toUpperCase()}
                    </span>
                  )}
                </div>
                <p className="text-sm text-gray-700 dark:text-gray-300 whitespace-pre-wrap">{message}</p>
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
              onClick={sendMessage}
              disabled={!message.trim() || sending}
              className="flex-1 px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              <Send className="w-5 h-5" />
              {sending ? 'Sending...' : scheduleFor ? 'Schedule Message' : 'Send Message'}
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
