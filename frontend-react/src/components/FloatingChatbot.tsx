import { useState, useRef, useEffect } from 'react'
import {
  Box,
  Paper,
  IconButton,
  TextField,
  Avatar,
  Typography,
  Chip,
  Fade,
  Slide,
  Badge,
} from '@mui/material'
import {
  SmartToy,
  Close,
  Minimize,
  Send,
  Mic,
  AttachFile,
  Settings,
} from '@mui/icons-material'
import { tradingColors } from '../theme/tradingViewTheme'
import axios from 'axios'
import { API_BASE } from '../config/api'

const USER_ID = 1

interface Message {
  role: 'user' | 'assistant' | 'system'
  content: string
  timestamp: Date
}

export default function FloatingChatbot() {
  const [isOpen, setIsOpen] = useState(false)
  const [isMinimized, setIsMinimized] = useState(false)
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState('')
  const [isTyping, setIsTyping] = useState(false)
  const [hasNotification, setHasNotification] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  // Proactive notifications (example)
  useEffect(() => {
    const interval = setInterval(() => {
      // Simulate notifications - in real app, this would come from backend
      if (!isOpen && Math.random() > 0.7) {
        setHasNotification(true)
      }
    }, 30000) // Check every 30 seconds
    return () => clearInterval(interval)
  }, [isOpen])

  const sendMessage = async () => {
    if (!input.trim()) return

    const userMessage: Message = {
      role: 'user',
      content: input,
      timestamp: new Date(),
    }

    setMessages((prev) => [...prev, userMessage])
    setInput('')
    setIsTyping(true)

    try {
      const response = await axios.post(`${API_BASE}/chat/message`, {
        message: input,
        user_id: USER_ID,
        use_rag: false,
      })

      const aiMessage: Message = {
        role: 'assistant',
        content: response.data.response,
        timestamp: new Date(),
      }

      setMessages((prev) => [...prev, aiMessage])
      setHasNotification(false)
    } catch (error) {
      const errorMessage: Message = {
        role: 'assistant',
        content: 'Sorry, I encountered an error. Please try again.',
        timestamp: new Date(),
      }
      setMessages((prev) => [...prev, errorMessage])
    } finally {
      setIsTyping(false)
    }
  }

  const suggestedPrompts = [
    "Today's market summary",
    'Analyze my portfolio',
    'Expense insights',
    'Find growth stocks',
    'Trip budget status',
  ]

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      sendMessage()
    }
  }

  return (
    <>
      {/* Floating Button */}
      <Box
        sx={{
          position: 'fixed',
          bottom: { xs: 24, md: 40 },
          right: { xs: 24, md: 40 },
          zIndex: 1000,
        }}
      >
        <Fade in={!isOpen}>
          <Badge
            badgeContent={hasNotification ? '!' : 0}
            color="error"
            overlap="circular"
            sx={{
              '& .MuiBadge-badge': {
                fontSize: '12px',
                width: 20,
                height: 20,
                borderRadius: '50%',
              },
            }}
          >
            <IconButton
              onClick={() => {
                setIsOpen(true)
                setIsMinimized(false)
                setHasNotification(false)
              }}
              sx={{
                width: 64,
                height: 64,
                background: `linear-gradient(135deg, ${tradingColors.accentPurple} 0%, ${tradingColors.accentCyan} 100%)`,
                color: 'white',
                boxShadow: '0 8px 16px rgba(0,0,0,0.3)',
                animation: 'pulse 2s infinite',
                '&:hover': {
                  transform: 'translateY(-4px)',
                  boxShadow: '0 12px 24px rgba(139, 92, 246, 0.5)',
                },
                transition: 'all 0.3s ease',
              }}
            >
              <SmartToy sx={{ fontSize: 32 }} />
            </IconButton>
          </Badge>
        </Fade>
      </Box>

      {/* Chat Window */}
      <Slide
        direction="up"
        in={isOpen}
        mountOnEnter
        unmountOnExit
        timeout={300}
      >
        <Paper
          sx={{
            position: 'fixed',
            bottom: { xs: 0, md: 40 },
            right: { xs: 0, md: 40 },
            width: { xs: '100vw', md: 420 },
            height: { xs: '100vh', md: isMinimized ? 60 : 650 },
            maxHeight: { xs: '100vh', md: '90vh' },
            display: 'flex',
            flexDirection: 'column',
            background: `linear-gradient(135deg, ${tradingColors.backgroundCard} 0%, ${tradingColors.backgroundSecondary} 100%)`,
            border: `1px solid ${tradingColors.accentPurple}40`,
            borderRadius: { xs: 0, md: 3 },
            boxShadow: '0 20px 60px rgba(0,0,0,0.5)',
            zIndex: 1001,
            overflow: 'hidden',
            transition: 'height 0.3s ease',
          }}
        >
          {/* Header */}
          <Box
            sx={{
              height: 60,
              background: `linear-gradient(135deg, ${tradingColors.accentPurple} 0%, ${tradingColors.accentCyan} 100%)`,
              display: 'flex',
              alignItems: 'center',
              px: 2,
              justifyContent: 'space-between',
            }}
          >
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
              <Avatar
                sx={{
                  width: 36,
                  height: 36,
                  background: 'rgba(255,255,255,0.2)',
                  animation: 'breathing 3s infinite',
                }}
              >
                <SmartToy sx={{ fontSize: 20 }} />
              </Avatar>
              <Box>
                <Typography variant="subtitle2" sx={{ fontWeight: 600, color: 'white' }}>
                  FinWise AI Assistant
                </Typography>
                <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.8)' }}>
                  {isTyping ? 'Typing...' : 'Online'}
                </Typography>
              </Box>
            </Box>
            <Box>
              <IconButton
                size="small"
                onClick={() => setIsMinimized(!isMinimized)}
                sx={{ color: 'white' }}
              >
                <Minimize />
              </IconButton>
              <IconButton
                size="small"
                onClick={() => setIsOpen(false)}
                sx={{ color: 'white' }}
              >
                <Close />
              </IconButton>
            </Box>
          </Box>

          {!isMinimized && (
            <>
              {/* Messages Area */}
              <Box
                sx={{
                  flex: 1,
                  overflowY: 'auto',
                  p: 2,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 2,
                }}
              >
                {messages.length === 0 && (
                  <Box
                    sx={{
                      textAlign: 'center',
                      py: 4,
                      color: tradingColors.textSecondary,
                    }}
                  >
                    <Typography variant="h6" sx={{ mb: 1, color: tradingColors.textPrimary }}>
                      Your AI Financial Advisor is Ready
                    </Typography>
                    <Typography variant="body2">
                      Get personalized investment advice, portfolio analysis, and market insights
                      in real-time
                    </Typography>
                  </Box>
                )}

                {messages.map((msg, idx) => (
                  <Box
                    key={idx}
                    sx={{
                      display: 'flex',
                      justifyContent: msg.role === 'user' ? 'flex-end' : 'flex-start',
                      gap: 1,
                    }}
                  >
                    {msg.role === 'assistant' && (
                      <Avatar
                        sx={{
                          width: 32,
                          height: 32,
                          background: `linear-gradient(135deg, ${tradingColors.accentPurple} 0%, ${tradingColors.accentCyan} 100%)`,
                        }}
                      >
                        <SmartToy sx={{ fontSize: 18 }} />
                      </Avatar>
                    )}
                    <Paper
                      sx={{
                        maxWidth: '75%',
                        p: 1.5,
                        background:
                          msg.role === 'user'
                            ? `linear-gradient(135deg, ${tradingColors.accentPurple} 0%, ${tradingColors.accentCyan} 100%)`
                            : tradingColors.backgroundSecondary,
                        color: msg.role === 'user' ? 'white' : tradingColors.textPrimary,
                        borderRadius: 2,
                      }}
                    >
                      <Typography variant="body2">{msg.content}</Typography>
                      <Typography
                        variant="caption"
                        sx={{
                          display: 'block',
                          mt: 0.5,
                          opacity: 0.7,
                          fontSize: '10px',
                        }}
                      >
                        {msg.timestamp.toLocaleTimeString([], {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </Typography>
                    </Paper>
                    {msg.role === 'user' && (
                      <Avatar sx={{ width: 32, height: 32, bgcolor: tradingColors.accentInfo }}>
                        U
                      </Avatar>
                    )}
                  </Box>
                ))}

                {isTyping && (
                  <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
                    <Avatar
                      sx={{
                        width: 32,
                        height: 32,
                        background: `linear-gradient(135deg, ${tradingColors.accentPurple} 0%, ${tradingColors.accentCyan} 100%)`,
                      }}
                    >
                      <SmartToy sx={{ fontSize: 18 }} />
                    </Avatar>
                    <Box
                      sx={{
                        display: 'flex',
                        gap: 0.5,
                        p: 1.5,
                        background: tradingColors.backgroundSecondary,
                        borderRadius: 2,
                      }}
                    >
                      <Box
                        sx={{
                          width: 8,
                          height: 8,
                          borderRadius: '50%',
                          background: tradingColors.accentCyan,
                          animation: 'bounce 1.4s infinite',
                          '&:nth-of-type(2)': {
                            animationDelay: '0.2s',
                          },
                          '&:nth-of-type(3)': {
                            animationDelay: '0.4s',
                          },
                        }}
                      />
                    </Box>
                  </Box>
                )}

                <div ref={messagesEndRef} />
              </Box>

              {/* Suggested Prompts */}
              {messages.length === 0 && (
                <Box
                  sx={{
                    px: 2,
                    pb: 1,
                    display: 'flex',
                    gap: 1,
                    overflowX: 'auto',
                    '&::-webkit-scrollbar': { display: 'none' },
                  }}
                >
                  {suggestedPrompts.map((prompt, idx) => (
                    <Chip
                      key={idx}
                      label={prompt}
                      size="small"
                      onClick={() => setInput(prompt)}
                      sx={{
                        background: tradingColors.backgroundSecondary,
                        color: tradingColors.textPrimary,
                        border: `1px solid ${tradingColors.borderLight}`,
                        '&:hover': {
                          background: tradingColors.accentPurple + '20',
                          borderColor: tradingColors.accentPurple,
                        },
                      }}
                    />
                  ))}
                </Box>
              )}

              {/* Input Area */}
              <Box
                sx={{
                  p: 2,
                  borderTop: `1px solid ${tradingColors.borderDark}`,
                  background: tradingColors.backgroundSecondary,
                }}
              >
                <Box sx={{ display: 'flex', gap: 1, alignItems: 'flex-end' }}>
                  <IconButton size="small" sx={{ color: tradingColors.textSecondary }}>
                    <AttachFile />
                  </IconButton>
                  <IconButton size="small" sx={{ color: tradingColors.textSecondary }}>
                    <Mic />
                  </IconButton>
                  <TextField
                    inputRef={inputRef}
                    fullWidth
                    multiline
                    maxRows={4}
                    placeholder="Ask me anything about your finances..."
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyPress={handleKeyPress}
                    sx={{
                      '& .MuiOutlinedInput-root': {
                        background: tradingColors.backgroundCard,
                        borderRadius: 2,
                        '& fieldset': {
                          borderColor: tradingColors.borderDark,
                        },
                        '&:hover fieldset': {
                          borderColor: tradingColors.accentCyan,
                        },
                        '&.Mui-focused fieldset': {
                          borderColor: tradingColors.accentCyan,
                        },
                      },
                    }}
                  />
                  <IconButton
                    onClick={sendMessage}
                    disabled={!input.trim()}
                    sx={{
                      background: `linear-gradient(135deg, ${tradingColors.accentPurple} 0%, ${tradingColors.accentCyan} 100%)`,
                      color: 'white',
                      '&:hover': {
                        background: `linear-gradient(135deg, ${tradingColors.accentCyan} 0%, ${tradingColors.accentPurple} 100%)`,
                      },
                      '&:disabled': {
                        opacity: 0.5,
                      },
                    }}
                  >
                    <Send />
                  </IconButton>
                </Box>
              </Box>
            </>
          )}
        </Paper>
      </Slide>

      {/* CSS Animations */}
      <style>{`
        @keyframes pulse {
          0%, 100% { transform: scale(1); }
          50% { transform: scale(1.05); }
        }
        @keyframes breathing {
          0%, 100% { transform: scale(1); }
          50% { transform: scale(1.1); }
        }
        @keyframes bounce {
          0%, 80%, 100% { transform: scale(0); }
          40% { transform: scale(1); }
        }
      `}</style>
    </>
  )
}

