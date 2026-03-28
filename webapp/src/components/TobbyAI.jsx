import React, { useState, useRef, useEffect } from 'react';
import { Send, Bot, User, Trash2, MessageSquare, Activity as ActivityIcon, Heart, Wind } from 'lucide-react';
import { ref, push, remove } from 'firebase/database';
import { database } from '../firebase';

export default function TobbyAI({ user, webChatHistory, deviceChatHistory, healthData }) {
  const [activeChat, setActiveChat] = useState('web');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [webChatHistory, deviceChatHistory]);

  const currentHistory = activeChat === 'web' ? webChatHistory : deviceChatHistory;

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!message.trim() || loading || activeChat === 'device') return;

    const userMessage = message.trim();
    setMessage('');
    setLoading(true);

    try {
      const webChatRef = ref(database, `users/${user.uid}/web_chat_history`);
      await push(webChatRef, {
        type: 'user',
        message: userMessage,
        timestamp: Date.now()
      });

      const groqApiKey = 'YOUR_GROQ_API_KEY';
      
      const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${groqApiKey}`
        },
        body: JSON.stringify({
          model: 'llama-3.3-70b-versatile',
          messages: [
            {
              role: 'system',
              content: `You are TOBBY, a professional medical health AI assistant. 

CRITICAL RESTRICTION: You ONLY answer medical and health-related questions. 

ALLOWED TOPICS:
- Vital signs interpretation (heart rate, SpO2, temperature, blood pressure)
- Symptoms and health concerns
- General health advice and wellness
- Medication information (general, not prescriptions)
- Disease information and prevention
- Fitness and nutrition related to health
- Mental health and stress management
- First aid and emergency guidance

FORBIDDEN TOPICS:
- Weather, sports, entertainment, politics, general knowledge
- Non-medical calculations or conversions
- Programming, technology (unless health-related)
- Any topic not directly related to health or medicine

IF USER ASKS NON-MEDICAL QUESTION: Respond with "I'm a medical AI assistant and can only help with health-related questions. Please ask about your vitals, symptoms, or health concerns."

Current patient vitals: Heart Rate: ${healthData.heartRate} BPM, SpO2: ${healthData.spO2}%, Temperature: ${healthData.temperature}°C. 

Provide clear, supportive health insights. Always remind users to consult healthcare professionals for serious medical concerns.`
            },
            ...webChatHistory.slice(-5).map(msg => ({
              role: msg.type === 'user' ? 'user' : 'assistant',
              content: msg.message
            })),
            {
              role: 'user',
              content: userMessage
            }
          ],
          temperature: 0.7,
          max_tokens: 500
        })
      });

      if (response.ok) {
        const data = await response.json();
        const aiResponse = data.choices[0].message.content;
        
        await push(webChatRef, {
          type: 'assistant',
          message: aiResponse,
          timestamp: Date.now()
        });
      } else {
        throw new Error(`API Error: ${response.status}`);
      }
    } catch (error) {
      console.error('Error:', error);
      const chatRef = ref(database, `users/${user.uid}/web_chat_history`);
      await push(chatRef, {
        type: 'assistant',
        message: 'Sorry, I encountered an error. Please try again.',
        timestamp: Date.now()
      });
    } finally {
      setLoading(false);
    }
  };

  const handleClearHistory = async () => {
    if (window.confirm(`Clear all ${activeChat === 'web' ? 'web' : 'device'} chat history?`)) {
      const chatRef = ref(database, `users/${user.uid}/${activeChat === 'web' ? 'web' : 'device'}_chat_history`);
      await remove(chatRef);
    }
  };

  return (
    <div className="min-h-screen py-12 px-4">
      <div className="max-w-7xl mx-auto">
        {/* Enhanced Header with Medical Illustration */}
        <div className="relative overflow-hidden bg-gradient-to-r from-teal-600 via-blue-600 to-purple-600 rounded-2xl p-8 mb-8 shadow-xl">
          <div className="relative z-10">
            <div className="inline-flex items-center gap-2 bg-white/20 backdrop-blur-sm px-4 py-2 rounded-full mb-4">
              <Bot className="w-5 h-5 text-white" />
              <span className="text-sm text-white font-semibold">AI-Powered Health Assistant</span>
            </div>
            <h1 className="text-4xl font-bold text-white mb-3">AI Assistant</h1>
            <p className="text-lg text-blue-100 max-w-2xl">
              Get instant health insights and personalized recommendations powered by artificial intelligence with your TOBBY device
            </p>
          </div>
          {/* Decorative AI illustration */}
          <div className="absolute right-0 top-0 bottom-0 w-1/3 opacity-10">
            <svg viewBox="0 0 200 200" className="h-full w-full">
              <circle cx="100" cy="80" r="30" fill="white"/>
              <circle cx="90" cy="75" r="5" fill="currentColor"/>
              <circle cx="110" cy="75" r="5" fill="currentColor"/>
              <path d="M85 90 Q100 95 115 90" stroke="currentColor" strokeWidth="3" fill="none"/>
              <rect x="70" y="120" width="60" height="40" rx="8" fill="white"/>
            </svg>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Sidebar - Health Context */}
          <div className="lg:col-span-1 space-y-6">
            {/* Current Health Status */}
            <div className="bg-card border border-border rounded-xl p-6 shadow-sm">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">Current Vitals</h3>
              <div className="space-y-3">
                <div className="flex items-center justify-between p-3 bg-red-50 dark:bg-red-950/20 rounded-lg border border-red-200 dark:border-red-800">
                  <div className="flex items-center gap-2">
                    <ActivityIcon className="w-4 h-4 text-red-600" />
                    <span className="text-sm font-medium text-gray-900 dark:text-gray-100">Heart Rate</span>
                  </div>
                  <span className="text-sm font-bold text-red-600">{healthData.heartRate || 0} bpm</span>
                </div>
                <div className="flex items-center justify-between p-3 bg-teal-50 dark:bg-teal-950/20 rounded-lg border border-teal-200 dark:border-teal-800">
                  <div className="flex items-center gap-2">
                    <ActivityIcon className="w-4 h-4 text-teal-600" />
                    <span className="text-sm font-medium text-gray-900 dark:text-gray-100">SpO2</span>
                  </div>
                  <span className="text-sm font-bold text-teal-600">{healthData.spO2 || 0}%</span>
                </div>
                <div className="flex items-center justify-between p-3 bg-orange-50 dark:bg-orange-950/20 rounded-lg border border-orange-200 dark:border-orange-800">
                  <div className="flex items-center gap-2">
                    <ActivityIcon className="w-4 h-4 text-orange-600" />
                    <span className="text-sm font-medium text-gray-900 dark:text-gray-100">Temperature</span>
                  </div>
                  <span className="text-sm font-bold text-orange-600">{healthData.temperature || 0}°C</span>
                </div>
              </div>
            </div>

            {/* Quick Suggestions */}
            <div className="bg-gradient-to-br from-teal-50 to-blue-50 dark:from-teal-950/20 dark:to-blue-950/20 border border-teal-200 dark:border-teal-800 rounded-xl p-6">
              <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100 mb-3">Quick Questions</h3>
              <div className="space-y-2">
                {[
                  "What's my current heart rate?",
                  "Analyze my health data",
                  "Give me wellness tips",
                  "How is my SpO2 level?"
                ].map((suggestion, index) => (
                  <button
                    key={index}
                    onClick={() => activeChat === 'web' && setMessage(suggestion)}
                    className="w-full text-left text-xs p-2 bg-white dark:bg-slate-800 hover:bg-gray-50 dark:hover:bg-slate-700 rounded-lg transition-colors text-gray-700 dark:text-gray-300 border border-gray-200 dark:border-gray-700"
                  >
                    {suggestion}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Main Chat Area */}
          <div className="lg:col-span-3">
            {/* Chat Mode Selector */}
            <div className="flex items-center justify-between mb-6">
              <div className="inline-flex bg-white dark:bg-slate-800 border border-gray-200 dark:border-gray-700 rounded-lg p-1">
                <button
                  onClick={() => setActiveChat('web')}
                  className={`px-4 py-2 text-sm font-medium rounded-md transition-colors flex items-center gap-2 ${
                    activeChat === 'web'
                      ? 'bg-teal-600 text-white'
                      : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
                  }`}
                >
                  <MessageSquare size={16} />
                  Web Chat
                </button>
                <button
                  onClick={() => setActiveChat('device')}
                  className={`px-4 py-2 text-sm font-medium rounded-md transition-colors flex items-center gap-2 ${
                    activeChat === 'device'
                      ? 'bg-teal-600 text-white'
                      : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
                  }`}
                >
                  <ActivityIcon size={16} />
                  Device Chat
                </button>
              </div>
              <button
                onClick={handleClearHistory}
                className="p-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-950/20 rounded-lg transition-colors"
                title="Clear history"
              >
                <Trash2 size={18} />
              </button>
            </div>

            {/* Chat Container */}
            <div className="bg-card border border-border rounded-xl flex flex-col h-[600px] shadow-sm">
              {/* Messages */}
              <div className="flex-1 overflow-y-auto p-6 space-y-6">
                {currentHistory.length === 0 ? (
                  <div className="flex flex-col items-center justify-center h-full text-center">
                    {/* Enhanced empty state with medical illustration */}
                    <div className="relative mb-6">
                      <div className="absolute inset-0 bg-teal-500/10 rounded-full blur-3xl"></div>
                      <div className="relative w-32 h-32 mx-auto bg-gradient-to-br from-teal-100 to-blue-100 dark:from-teal-900/30 dark:to-blue-900/30 rounded-full flex items-center justify-center shadow-xl">
                        <Bot size={64} className="text-teal-600 dark:text-teal-400" />
                      </div>
                    </div>
                    <h3 className="text-3xl font-bold text-gray-900 dark:text-gray-100 mb-3">Start a Conversation</h3>
                    <p className="text-gray-600 dark:text-gray-400 mb-8 max-w-md text-lg">
                      {activeChat === 'web'
                        ? 'Ask me anything about your health, wellness, or medical questions'
                        : 'Device conversations will appear here'}
                    </p>
                    {activeChat === 'web' && (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-w-2xl">
                        {[
                          { icon: Heart, text: "What's my current heart rate?", color: "from-red-500 to-pink-500" },
                          { icon: ActivityIcon, text: "Analyze my health data", color: "from-blue-500 to-cyan-500" },
                          { icon: ActivityIcon, text: "Give me wellness tips", color: "from-green-500 to-emerald-500" },
                          { icon: Wind, text: "How is my SpO2 level?", color: "from-purple-500 to-indigo-500" }
                        ].map((item, i) => (
                          <button
                            key={i}
                            onClick={() => setMessage(item.text)}
                            className={`flex items-center gap-3 p-4 bg-gradient-to-r ${item.color} text-white rounded-xl hover:shadow-lg transition-all text-left`}
                          >
                            <item.icon className="w-6 h-6" />
                            <span className="text-sm font-medium">{item.text}</span>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                ) : (
                  <>
                    {currentHistory.map((chat, index) => (
                      <div key={index} className={`flex ${chat.type === 'user' ? 'justify-end' : 'justify-start'}`}>
                        <div className={`flex items-end space-x-3 max-w-[80%] ${chat.type === 'user' ? 'flex-row-reverse space-x-reverse' : ''}`}>
                          <div className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ${
                            chat.type === 'user' 
                              ? 'bg-teal-600' 
                              : 'bg-blue-100 dark:bg-blue-900/30'
                          }`}>
                            {chat.type === 'user' ? (
                              <User size={18} className="text-white" />
                            ) : (
                              <Bot size={18} className="text-blue-600" />
                            )}
                          </div>
                          <div className={`rounded-xl px-4 py-3 ${
                            chat.type === 'user'
                              ? 'bg-teal-600 text-white'
                              : 'bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-gray-100'
                          }`}>
                            <p className="text-sm leading-relaxed whitespace-pre-wrap">{chat.message}</p>
                            <p className={`text-xs mt-2 ${
                              chat.type === 'user' ? 'text-teal-100' : 'text-gray-500 dark:text-gray-400'
                            }`}>
                              {new Date(chat.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                            </p>
                          </div>
                        </div>
                      </div>
                    ))}
                    {loading && (
                      <div className="flex justify-start">
                        <div className="flex items-end space-x-3 max-w-[80%]">
                          <div className="w-10 h-10 rounded-full bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center flex-shrink-0">
                            <Bot size={18} className="text-blue-600" />
                          </div>
                          <div className="bg-gray-100 dark:bg-gray-800 rounded-xl px-4 py-3">
                            <div className="flex space-x-2">
                              <div className="w-2 h-2 bg-gray-600 dark:bg-gray-400 rounded-full animate-bounce"></div>
                              <div className="w-2 h-2 bg-gray-600 dark:bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                              <div className="w-2 h-2 bg-gray-600 dark:bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.4s' }}></div>
                            </div>
                          </div>
                        </div>
                      </div>
                    )}
                    <div ref={messagesEndRef} />
                  </>
                )}
              </div>

              {/* Input */}
              <form onSubmit={handleSendMessage} className="p-6 border-t border-border bg-gray-50 dark:bg-gray-800/50">
                {activeChat === 'device' ? (
                  <div className="flex items-center justify-center py-4 px-6 bg-yellow-50 dark:bg-yellow-950/20 rounded-lg border border-yellow-200 dark:border-yellow-800">
                    <p className="text-sm text-yellow-800 dark:text-yellow-300 text-center font-medium">
                      Device chat is read-only • Switch to Web Chat to send messages
                    </p>
                  </div>
                ) : (
                  <div className="flex space-x-3">
                    <input
                      type="text"
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Type your message..."
                      disabled={loading}
                      className="flex-1 px-4 py-3 rounded-lg bg-white dark:bg-slate-800 border border-gray-300 dark:border-gray-700 focus:outline-none focus:ring-2 focus:ring-teal-600 disabled:opacity-50 text-gray-900 dark:text-gray-100"
                    />
                    <button
                      type="submit"
                      disabled={!message.trim() || loading}
                      className="px-6 py-3 bg-teal-600 text-white rounded-lg hover:bg-teal-700 transition-all disabled:opacity-50 flex items-center justify-center font-medium"
                    >
                      <Send size={20} />
                    </button>
                  </div>
                )}
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
