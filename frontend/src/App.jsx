import { useState, useRef, useEffect } from 'react'
import './App.css'

function App() {
  const [messages, setMessages] = useState([
    { text: "🤖 SYSTEM INITIALIZED. I am an advanced AI neural network ready for interaction. Input commands or engage in conversation protocol.", isUser: false, timestamp: new Date() }
  ])
  const [inputMessage, setInputMessage] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [stats, setStats] = useState({ total_conversations: 0, learned_responses: 0 })
  const messagesEndRef = useRef(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }

  useEffect(() => {
    scrollToBottom()
    fetchStats()
  }, [messages])

  const fetchStats = async () => {
    try {
      const response = await fetch('http://localhost:8000/stats')
      const data = await response.json()
      setStats(data)
    } catch (error) {
      console.error('Error fetching stats:', error)
    }
  }

  const sendMessage = async () => {
    if (!inputMessage.trim()) return

    const userMessage = { text: inputMessage, isUser: true, timestamp: new Date() }
    setMessages(prev => [...prev, userMessage])
    setInputMessage('')
    setIsLoading(true)

    try {
      const response = await fetch('http://localhost:8000/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ message: inputMessage }),
      })

      const data = await response.json()
      const aiMessage = { 
        text: data.response, 
        isUser: false, 
        timestamp: new Date(),
        emotion: data.emotion 
      }
      
      setMessages(prev => [...prev, aiMessage])
      fetchStats()
    } catch (error) {
      console.error('Error:', error)
      const errorMessage = { 
        text: "⚠️ CONNECTION ERROR: Neural network temporarily offline. Attempting to reconnect...", 
        isUser: false, 
        timestamp: new Date() 
      }
      setMessages(prev => [...prev, errorMessage])
    } finally {
      setIsLoading(false)
    }
  }

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      sendMessage()
    }
  }

  const sendDemoMessage = (message) => {
    setInputMessage(message)
    setTimeout(() => sendMessage(), 100)
  }

  const getEmotionColor = (emotion) => {
    const colors = {
      happy: 'text-green-400',
      sad: 'text-blue-400',
      angry: 'text-red-400',
      surprised: 'text-yellow-400',
      neutral: 'text-gray-400'
    }
    return colors[emotion] || 'text-gray-400'
  }

  const getEmotionIcon = (emotion) => {
    const icons = {
      happy: '✅',
      sad: '🔵',
      angry: '🔴',
      surprised: '⚡',
      neutral: '⚪'
    }
    return icons[emotion] || '⚪'
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-black to-gray-800 relative overflow-hidden">
      {/* Animated Circuit Background */}
      <div className="absolute inset-0">
        <div className="absolute inset-0 bg-circuit-pattern opacity-10"></div>
        <div className="absolute top-0 left-0 w-full h-full">
          <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-cyan-500/20 rounded-full blur-3xl animate-pulse-slow"></div>
          <div className="absolute top-1/2 right-1/4 w-48 h-48 bg-green-500/20 rounded-full blur-3xl animate-pulse-slow animation-delay-1000"></div>
          <div className="absolute bottom-1/4 left-1/2 w-56 h-56 bg-blue-500/20 rounded-full blur-3xl animate-pulse-slow animation-delay-2000"></div>
        </div>
        {/* Grid overlay */}
        <div className="absolute inset-0 bg-grid-pattern opacity-5"></div>
      </div>

      <div className="relative z-10 container mx-auto max-w-6xl h-screen flex flex-col">
        {/* Header */}
        <div className="bg-black/40 backdrop-blur-xl border-b border-cyan-500/30 p-6 shadow-2xl">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="w-14 h-14 bg-gradient-to-r from-cyan-500 to-blue-600 rounded-lg flex items-center justify-center border border-cyan-400/50 shadow-lg shadow-cyan-500/25">
                <span className="text-2xl animate-pulse">🤖</span>
              </div>
              <div>
                <h1 className="text-3xl font-bold text-transparent bg-gradient-to-r from-cyan-400 via-blue-500 to-purple-600 bg-clip-text flex items-center gap-3">
                  NEURAL AI SYSTEM
                  <span className="text-xs bg-green-500 text-black px-2 py-1 rounded font-mono animate-pulse">ONLINE</span>
                </h1>
                <p className="text-cyan-300/80 text-sm font-mono">QUANTUM • LEARNING • PROCESSING • MEMORY • EMOTION_DETECT</p>
              </div>
            </div>
            <div className="text-right">
              <div className="bg-black/60 backdrop-blur-sm rounded-lg p-4 border border-cyan-500/30 text-cyan-300">
                <div className="text-xs opacity-80 font-mono">SYSTEM_STATUS</div>
                <div className="font-bold font-mono text-green-400">SESSIONS: {stats.total_conversations}</div>
                <div className="font-bold font-mono text-blue-400">MEMORY: {stats.learned_responses}</div>
              </div>
            </div>
          </div>
        </div>

        {/* Command Buttons */}
        <div className="bg-black/20 backdrop-blur-sm p-4 border-b border-cyan-500/20">
          <div className="flex flex-wrap gap-2">
            {[
              { text: 'My name is John', icon: '👤', label: 'SET_USER_ID', color: 'from-cyan-500 to-blue-600' },
              { text: 'what is 5 plus 3', icon: '🔢', label: 'CALC_MODE', color: 'from-green-500 to-emerald-600' },
              { text: 'learn: what is AI | Artificial Intelligence', icon: '📡', label: 'LEARN_PROTOCOL', color: 'from-purple-500 to-pink-600' },
              { text: 'what time is it', icon: '⏰', label: 'TIME_SYNC', color: 'from-orange-500 to-red-600' },
              { text: 'I am feeling awesome today!', icon: '🔍', label: 'EMOTION_SCAN', color: 'from-yellow-500 to-orange-600' },
              { text: 'you are smart', icon: '⚡', label: 'FEEDBACK', color: 'from-indigo-500 to-purple-600' }
            ].map((demo, index) => (
              <button 
                key={index}
                onClick={() => sendDemoMessage(demo.text)}
                className={`flex items-center gap-2 px-4 py-2 bg-gradient-to-r ${demo.color} hover:scale-105 backdrop-blur-sm rounded border border-white/20 text-white text-xs font-mono transition-all duration-300 hover:shadow-lg hover:shadow-cyan-500/25`}
              >
                <span>{demo.icon}</span>
                {demo.label}
              </button>
            ))}
          </div>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {messages.map((message, index) => (
            <div key={index} className={`flex ${message.isUser ? 'justify-end' : 'justify-start'} animate-slideIn`}>
              <div className={`max-w-xs lg:max-w-md px-6 py-4 rounded-lg shadow-xl border transition-all duration-300 ${
                message.isUser 
                  ? 'bg-gradient-to-r from-cyan-600 to-blue-700 text-white border-cyan-400/50 rounded-br-none shadow-cyan-500/25' 
                  : 'bg-black/60 backdrop-blur-xl text-cyan-100 border-cyan-500/30 rounded-bl-none shadow-black/50'
              }`}>
                <div className="text-sm leading-relaxed font-mono">{message.text}</div>
                <div className="flex items-center justify-between mt-3 text-xs opacity-70">
                  <span className="font-mono">[{message.timestamp.toLocaleTimeString()}]</span>
                  {message.emotion && (
                    <span className={`flex items-center gap-1 ${getEmotionColor(message.emotion)} font-mono font-bold`}>
                      {getEmotionIcon(message.emotion)} {message.emotion.toUpperCase()}
                    </span>
                  )}
                </div>
              </div>
            </div>
          ))}
          
          {isLoading && (
            <div className="flex justify-start animate-slideIn">
              <div className="bg-black/60 backdrop-blur-xl rounded-lg rounded-bl-none px-6 py-4 border border-cyan-500/30">
                <div className="flex items-center space-x-3">
                  <div className="flex space-x-1">
                    <div className="w-2 h-2 bg-cyan-400 rounded-full animate-bounce"></div>
                    <div className="w-2 h-2 bg-green-400 rounded-full animate-bounce" style={{animationDelay: '0.1s'}}></div>
                    <div className="w-2 h-2 bg-blue-400 rounded-full animate-bounce" style={{animationDelay: '0.2s'}}></div>
                  </div>
                  <span className="text-sm text-cyan-300 font-mono">PROCESSING_REQUEST...</span>
                </div>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input Terminal */}
        <div className="bg-black/40 backdrop-blur-xl border-t border-cyan-500/30 p-6 shadow-2xl">
          <div className="flex space-x-4">
            <div className="flex-1 relative">
              <div className="absolute left-4 top-1/2 transform -translate-y-1/2 text-cyan-400 font-mono text-sm">
                $
              </div>
              <input
                type="text"
                value={inputMessage}
                onChange={(e) => setInputMessage(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="Enter command or message..."
                className="w-full pl-8 pr-12 py-4 bg-black/60 backdrop-blur-sm border border-cyan-500/50 rounded-lg text-cyan-100 placeholder-cyan-400/60 focus:ring-2 focus:ring-cyan-500 focus:border-cyan-400 outline-none transition-all duration-300 font-mono shadow-inner"
                disabled={isLoading}
              />
              <div className="absolute right-4 top-1/2 transform -translate-y-1/2 text-cyan-400/60">
                ⚡
              </div>
            </div>
            <button
              onClick={sendMessage}
              disabled={isLoading || !inputMessage.trim()}
              className="px-8 py-4 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-bold rounded-lg transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed hover:scale-105 shadow-lg shadow-cyan-500/25 border border-cyan-400/50"
            >
              {isLoading ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
              ) : (
                <span className="flex items-center gap-2 font-mono">
                  SEND <span>⚡</span>
                </span>
              )}
            </button>
          </div>
          <div className="text-xs text-cyan-400/60 mt-3 text-center font-mono">
            ⚡ NEURAL_COMMANDS: "My name is [USER]", "5 plus 3", "learn: query | response" | SYSTEM_READY
          </div>
        </div>
      </div>
    </div>
  )
}

export default App