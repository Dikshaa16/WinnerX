import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { database } from '../firebase';
import { ref, onValue, set, push } from 'firebase/database';
import {
  MessageSquare, Clock, CheckCircle, Send, Paperclip, Star, Archive,
  Filter, Search, Bell, BellOff, Trash2, Reply, Forward, MoreVertical,
  AlertCircle, FileText, Image as ImageIcon, Video, Mic, Phone, Calendar
} from 'lucide-react';
import { format, formatDistanceToNow } from 'date-fns';

export default function AdvancedDoctorMessages({ deviceId, user }) {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [replyText, setReplyText] = useState('');
  const [selectedMessage, setSelectedMessage] = useState(null);
  const [filterType, setFilterType] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [showCompose, setShowCompose] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const [sending, setSending] = useState(false);

  useEffect(() => {
    if (!deviceId) return;

    const messagesRef = ref(database, `doctor_messages/${deviceId}`);
    const unsubscribe = onValue(messagesRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        const messagesArray = Object.entries(data).map(([id, msg]) => ({
          id,
          ...msg,
          priority: msg.priority || 'normal',
          category: msg.category || 'general',
          starred: msg.starred || false,
          archived: msg.archived || false
        })).sort((a, b) => b.timestamp - a.timestamp);
        
        setMessages(messagesArray);
        setUnreadCount(messagesArray.filter(m => !m.read).length);
      } else {
        setMessages([]);
        setUnreadCount(0);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, [deviceId]);

  const sendReply = async () => {
    if (!replyText.trim() || !selectedMessage) return;
    
    setSending(true);
    try {
      const repliesRef = ref(database, `patient_replies/${deviceId}/${Date.now()}`);
      await set(repliesRef, {
        message: replyText,
        timestamp: Date.now(),
        replyTo: selectedMessage.id,
        from: 'patient',
        patientEmail: user.email
      });
      
      setReplyText('');
      alert('✅ Reply sent to doctor!');
    } catch (error) {
      alert('❌ Failed to send reply');
    } finally {
      setSending(false);
    }
  };

  const markAsRead = async (messageId) => {
    const messageRef = ref(database, `doctor_messages/${deviceId}/${messageId}/read`);
    await set(messageRef, true);
  };

  const toggleStar = async (messageId, currentStarred) => {
    const starRef = ref(database, `doctor_messages/${deviceId}/${messageId}/starred`);
    await set(starRef, !currentStarred);
  };

  const archiveMessage = async (messageId) => {
    const archiveRef = ref(database, `doctor_messages/${deviceId}/${messageId}/archived`);
    await set(archiveRef, true);
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'urgent': return 'border-red-500 bg-red-50 dark:bg-red-950/20';
      case 'high': return 'border-orange-500 bg-orange-50 dark:bg-orange-950/20';
      default: return 'border-teal-500 bg-teal-50 dark:bg-teal-950/20';
    }
  };

  const getCategoryIcon = (category) => {
    switch (category) {
      case 'prescription': return <FileText className="w-4 h-4" />;
      case 'appointment': return <Calendar className="w-4 h-4" />;
      case 'test_results': return <AlertCircle className="w-4 h-4" />;
      case 'follow_up': return <Phone className="w-4 h-4" />;
      default: return <MessageSquare className="w-4 h-4" />;
    }
  };

  const filteredMessages = messages.filter(msg => {
    if (msg.archived && filterType !== 'archived') return false;
    if (filterType === 'unread' && msg.read) return false;
    if (filterType === 'starred' && !msg.starred) return false;
    if (filterType === 'urgent' && msg.priority !== 'urgent') return false;
    if (searchQuery && !msg.message.toLowerCase().includes(searchQuery.toLowerCase())) return false;
    return true;
  });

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
      <div className="relative overflow-hidden bg-gradient-to-r from-teal-600 via-blue-600 to-indigo-600 rounded-2xl p-8 text-white shadow-xl">
        <div className="relative z-10">
          <div className="flex items-center justify-between">
            <div>
              <div className="inline-flex items-center gap-2 bg-white/20 backdrop-blur-sm px-4 py-2 rounded-full mb-3">
                <MessageSquare className="w-5 h-5 text-white" />
                <span className="text-sm text-white font-semibold">Secure Communication</span>
              </div>
              <h1 className="text-4xl font-bold mb-2">Messages</h1>
              <p className="text-teal-100 text-lg">Secure communication with your healthcare team</p>
            </div>
            <div className="flex items-center gap-4">
              <div className="text-center bg-white/20 backdrop-blur-sm rounded-xl px-6 py-3">
                <div className="text-3xl font-bold">{messages.length}</div>
                <div className="text-sm text-teal-100">Total</div>
              </div>
              <div className="text-center bg-white/20 backdrop-blur-sm rounded-xl px-6 py-3">
                <div className="text-3xl font-bold">{unreadCount}</div>
                <div className="text-sm text-teal-100">Unread</div>
              </div>
            </div>
          </div>
        </div>
        {/* Decorative illustration */}
        <div className="absolute right-0 top-0 bottom-0 w-1/4 opacity-10">
          <svg viewBox="0 0 200 200" className="h-full w-full">
            <rect x="40" y="60" width="80" height="50" rx="8" fill="white"/>
            <circle cx="60" cy="75" r="5" fill="currentColor"/>
            <line x1="70" y1="75" x2="110" y2="75" stroke="currentColor" strokeWidth="3"/>
            <line x1="70" y1="85" x2="100" y2="85" stroke="currentColor" strokeWidth="3"/>
          </svg>
        </div>
      </div>

      {/* Filters and Search */}
      <div className="bg-white dark:bg-slate-800 rounded-xl p-4 border border-gray-200 dark:border-gray-700">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search messages..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-gray-50 dark:bg-slate-900 border border-gray-200 dark:border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600"
            />
          </div>
          <div className="flex gap-2 overflow-x-auto">
            {[
              { id: 'all', label: 'All', icon: MessageSquare },
              { id: 'unread', label: 'Unread', icon: Bell },
              { id: 'starred', label: 'Starred', icon: Star },
              { id: 'urgent', label: 'Urgent', icon: AlertCircle },
              { id: 'archived', label: 'Archived', icon: Archive }
            ].map(filter => (
              <button
                key={filter.id}
                onClick={() => setFilterType(filter.id)}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg whitespace-nowrap transition-colors ${
                  filterType === filter.id
                    ? 'bg-teal-600 text-white'
                    : 'bg-gray-100 dark:bg-slate-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-slate-600'
                }`}
              >
                <filter.icon className="w-4 h-4" />
                {filter.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Messages List */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Message List */}
        <div className="lg:col-span-1 space-y-3">
          {filteredMessages.length === 0 ? (
            <div className="bg-white dark:bg-slate-800 rounded-xl p-12 text-center border border-gray-200 dark:border-gray-700">
              {/* Medical illustration for empty state */}
              <div className="relative mb-6">
                <div className="absolute inset-0 bg-teal-500/10 rounded-full blur-3xl"></div>
                <div className="relative w-32 h-32 mx-auto bg-gradient-to-br from-teal-100 to-blue-100 dark:from-teal-900/30 dark:to-blue-900/30 rounded-full flex items-center justify-center">
                  <MessageSquare className="w-16 h-16 text-teal-600 dark:text-teal-400" />
                </div>
              </div>
              <h3 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-2">
                No messages found
              </h3>
              <p className="text-gray-600 dark:text-gray-400 mb-6">
                Your secure conversations with healthcare providers will appear here
              </p>
              <button className="inline-flex items-center gap-2 px-6 py-3 bg-teal-600 text-white rounded-xl hover:bg-teal-700 transition-colors font-semibold shadow-lg">
                <MessageSquare className="w-5 h-5" />
                Start Conversation
              </button>
            </div>
          ) : (
            filteredMessages.map((message, index) => (
              <motion.div
                key={message.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.05 }}
                onClick={() => {
                  setSelectedMessage(message);
                  if (!message.read) markAsRead(message.id);
                }}
                className={`bg-white dark:bg-slate-800 rounded-xl p-4 border-l-4 cursor-pointer transition-all hover:shadow-lg ${
                  getPriorityColor(message.priority)
                } ${selectedMessage?.id === message.id ? 'ring-2 ring-teal-600' : ''} ${
                  !message.read ? 'font-semibold' : ''
                }`}
              >
                <div className="flex items-start justify-between mb-2">
                  <div className="flex items-center gap-2">
                    {getCategoryIcon(message.category)}
                    <span className="text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase">
                      {message.category?.replace('_', ' ') || 'General'}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    {!message.read && (
                      <div className="w-2 h-2 bg-teal-600 rounded-full animate-pulse"></div>
                    )}
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleStar(message.id, message.starred);
                      }}
                      className="hover:scale-110 transition-transform"
                    >
                      <Star className={`w-4 h-4 ${message.starred ? 'fill-yellow-400 text-yellow-400' : 'text-gray-400'}`} />
                    </button>
                  </div>
                </div>
                <p className="text-sm text-gray-700 dark:text-gray-300 line-clamp-2 mb-2">
                  {message.message}
                </p>
                <div className="flex items-center justify-between text-xs text-gray-500">
                  <span>{formatDistanceToNow(new Date(message.timestamp), { addSuffix: true })}</span>
                  {message.priority === 'urgent' && (
                    <span className="bg-red-100 text-red-600 px-2 py-0.5 rounded-full font-semibold">
                      URGENT
                    </span>
                  )}
                </div>
              </motion.div>
            ))
          )}
        </div>

        {/* Message Detail */}
        <div className="lg:col-span-2">
          {selectedMessage ? (
            <div className="bg-white dark:bg-slate-800 rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden">
              {/* Message Header */}
              <div className="bg-gradient-to-r from-teal-50 to-blue-50 dark:from-teal-950/20 dark:to-blue-950/20 p-6 border-b border-gray-200 dark:border-gray-700">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-teal-600 rounded-full flex items-center justify-center">
                      <MessageSquare className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <h3 className="text-lg font-bold text-gray-900 dark:text-gray-100">
                        Dr. {selectedMessage.doctorName || 'Your Doctor'}
                      </h3>
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        {format(new Date(selectedMessage.timestamp), 'MMMM dd, yyyy • HH:mm')}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => toggleStar(selectedMessage.id, selectedMessage.starred)}
                      className="p-2 hover:bg-white dark:hover:bg-slate-700 rounded-lg transition-colors"
                    >
                      <Star className={`w-5 h-5 ${selectedMessage.starred ? 'fill-yellow-400 text-yellow-400' : 'text-gray-400'}`} />
                    </button>
                    <button
                      onClick={() => archiveMessage(selectedMessage.id)}
                      className="p-2 hover:bg-white dark:hover:bg-slate-700 rounded-lg transition-colors"
                    >
                      <Archive className="w-5 h-5 text-gray-600" />
                    </button>
                  </div>
                </div>
                
                {/* Priority Badge */}
                {selectedMessage.priority !== 'normal' && (
                  <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-sm font-semibold ${
                    selectedMessage.priority === 'urgent' 
                      ? 'bg-red-100 text-red-600' 
                      : 'bg-orange-100 text-orange-600'
                  }`}>
                    <AlertCircle className="w-4 h-4" />
                    {selectedMessage.priority.toUpperCase()} PRIORITY
                  </div>
                )}
              </div>

              {/* Message Body */}
              <div className="p-6">
                <div className="prose dark:prose-invert max-w-none">
                  <p className="text-gray-700 dark:text-gray-300 whitespace-pre-wrap leading-relaxed">
                    {selectedMessage.message}
                  </p>
                </div>

                {/* Attachments (if any) */}
                {selectedMessage.attachments && (
                  <div className="mt-6 p-4 bg-gray-50 dark:bg-slate-900 rounded-lg">
                    <h4 className="text-sm font-semibold text-gray-900 dark:text-gray-100 mb-3">Attachments</h4>
                    <div className="space-y-2">
                      {selectedMessage.attachments.map((attachment, i) => (
                        <div key={i} className="flex items-center gap-3 p-2 bg-white dark:bg-slate-800 rounded border border-gray-200 dark:border-gray-700">
                          <FileText className="w-5 h-5 text-teal-600" />
                          <span className="text-sm text-gray-700 dark:text-gray-300">{attachment.name}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Reply Section */}
              <div className="border-t border-gray-200 dark:border-gray-700 p-6 bg-gray-50 dark:bg-slate-900">
                <h4 className="text-sm font-semibold text-gray-900 dark:text-gray-100 mb-3">Reply to Doctor</h4>
                <div className="space-y-3">
                  <textarea
                    value={replyText}
                    onChange={(e) => setReplyText(e.target.value)}
                    placeholder="Type your reply here..."
                    className="w-full h-32 p-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-slate-800 text-gray-900 dark:text-gray-100 resize-none focus:ring-2 focus:ring-teal-600 focus:border-transparent"
                  />
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <button className="p-2 hover:bg-gray-200 dark:hover:bg-slate-700 rounded-lg transition-colors">
                        <Paperclip className="w-5 h-5 text-gray-600 dark:text-gray-400" />
                      </button>
                      <button className="p-2 hover:bg-gray-200 dark:hover:bg-slate-700 rounded-lg transition-colors">
                        <ImageIcon className="w-5 h-5 text-gray-600 dark:text-gray-400" />
                      </button>
                    </div>
                    <button
                      onClick={sendReply}
                      disabled={!replyText.trim() || sending}
                      className="flex items-center gap-2 px-6 py-2 bg-teal-600 text-white rounded-lg hover:bg-teal-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <Send className="w-4 h-4" />
                      {sending ? 'Sending...' : 'Send Reply'}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-white dark:bg-slate-800 rounded-xl p-12 text-center border border-gray-200 dark:border-gray-700 h-full flex items-center justify-center">
              <div>
                {/* Medical illustration for select message state */}
                <div className="relative mb-6">
                  <div className="absolute inset-0 bg-blue-500/10 rounded-full blur-3xl"></div>
                  <div className="relative w-32 h-32 mx-auto bg-gradient-to-br from-blue-100 to-indigo-100 dark:from-blue-900/30 dark:to-indigo-900/30 rounded-full flex items-center justify-center">
                    <MessageSquare className="w-16 h-16 text-blue-600 dark:text-blue-400" />
                  </div>
                </div>
                <h3 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-2">
                  Select a message to view
                </h3>
                <p className="text-gray-600 dark:text-gray-400">
                  Click on any message from the list to read and reply
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
