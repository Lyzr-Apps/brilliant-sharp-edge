'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { ScrollArea } from '@/components/ui/scroll-area'
import { cn } from '@/lib/utils'
import { Send, Plus, Menu, X, MessageSquare } from 'react-icons/ai'
import { BsRobot, BsPersonFill } from 'react-icons/bs'

const AGENT_ID = '694418a3fb9128aba0f99a0d'

// Types
interface Message {
  id: string
  role: 'user' | 'assistant'
  content: string
  timestamp: Date
}

interface Conversation {
  id: string
  title: string
  messages: Message[]
  createdAt: Date
  updatedAt: Date
}

// Utility functions
function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
}

function getRelativeTime(date: Date): string {
  const now = new Date()
  const diffMs = now.getTime() - date.getTime()
  const diffMins = Math.floor(diffMs / 60000)
  const diffHours = Math.floor(diffMs / 3600000)
  const diffDays = Math.floor(diffMs / 86400000)

  if (diffMins < 1) return 'just now'
  if (diffMins < 60) return `${diffMins}m ago`
  if (diffHours < 24) return `${diffHours}h ago`
  if (diffDays < 7) return `${diffDays}d ago`
  return date.toLocaleDateString()
}

function truncateText(text: string, maxLength: number = 50): string {
  if (text.length <= maxLength) return text
  return text.substring(0, maxLength) + '...'
}

// Sample conversations for initial state
function createSampleConversations(): Conversation[] {
  const now = new Date()
  const oneHourAgo = new Date(now.getTime() - 3600000)
  const oneDayAgo = new Date(now.getTime() - 86400000)

  return [
    {
      id: generateId(),
      title: 'Hello! How can I help you today?',
      messages: [
        {
          id: generateId(),
          role: 'user',
          content: 'Hello! How can I help you today?',
          timestamp: oneDayAgo,
        },
        {
          id: generateId(),
          role: 'assistant',
          content:
            "I'm here to assist you with any questions or tasks you might have. Feel free to ask me anything!",
          timestamp: new Date(oneDayAgo.getTime() + 5000),
        },
      ],
      createdAt: oneDayAgo,
      updatedAt: oneDayAgo,
    },
    {
      id: generateId(),
      title: 'What are your favorite topics?',
      messages: [
        {
          id: generateId(),
          role: 'user',
          content: 'What are your favorite topics to discuss?',
          timestamp: oneHourAgo,
        },
        {
          id: generateId(),
          role: 'assistant',
          content:
            'I enjoy discussing a wide variety of topics including technology, science, history, and creative writing. What interests you?',
          timestamp: new Date(oneHourAgo.getTime() + 5000),
        },
      ],
      createdAt: oneHourAgo,
      updatedAt: oneHourAgo,
    },
    {
      id: generateId(),
      title: 'Tell me something interesting',
      messages: [
        {
          id: generateId(),
          role: 'user',
          content: 'Tell me something interesting',
          timestamp: new Date(now.getTime() - 300000),
        },
        {
          id: generateId(),
          role: 'assistant',
          content:
            'Did you know? Honey never spoils. Archaeologists have found 3,000-year-old honey in Egyptian tombs that was still perfectly edible!',
          timestamp: new Date(now.getTime() - 295000),
        },
      ],
      createdAt: new Date(now.getTime() - 300000),
      updatedAt: new Date(now.getTime() - 295000),
    },
  ]
}

// Message Bubble Component
function MessageBubble({ message }: { message: Message }) {
  const isUser = message.role === 'user'

  return (
    <div className={cn('flex gap-3 mb-4 animate-in fade-in-50', isUser ? 'justify-end' : 'justify-start')}>
      {!isUser && <BsRobot className="w-8 h-8 text-blue-500 flex-shrink-0 mt-1" />}

      <div
        className={cn(
          'max-w-xs lg:max-w-md px-4 py-2 rounded-lg',
          isUser
            ? 'bg-blue-500 text-white rounded-br-none'
            : 'bg-gray-100 text-gray-900 rounded-bl-none'
        )}
      >
        <p className="text-sm break-words">{message.content}</p>
        <span className={cn('text-xs mt-1 block', isUser ? 'text-blue-100' : 'text-gray-500')}>
          {getRelativeTime(message.timestamp)}
        </span>
      </div>

      {isUser && <BsPersonFill className="w-8 h-8 text-blue-500 flex-shrink-0 mt-1" />}
    </div>
  )
}

// Typing Indicator Component
function TypingIndicator() {
  return (
    <div className="flex gap-3 mb-4">
      <BsRobot className="w-8 h-8 text-blue-500 flex-shrink-0 mt-1" />
      <div className="bg-gray-100 text-gray-900 px-4 py-2 rounded-lg rounded-bl-none">
        <div className="flex gap-1">
          <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
          <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
          <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
        </div>
      </div>
    </div>
  )
}

// Sidebar Component
function Sidebar({
  conversations,
  currentConversationId,
  onSelectConversation,
  onNewChat,
  onDeleteConversation,
  isOpen,
  onClose,
}: {
  conversations: Conversation[]
  currentConversationId: string | null
  onSelectConversation: (id: string) => void
  onNewChat: () => void
  onDeleteConversation: (id: string) => void
  isOpen: boolean
  onClose: () => void
}) {
  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div className="fixed inset-0 bg-black/50 z-40 lg:hidden" onClick={onClose} />
      )}

      {/* Sidebar */}
      <div
        className={cn(
          'fixed left-0 top-0 h-screen w-64 bg-gradient-to-b from-gray-50 to-gray-100 border-r border-gray-200 z-50 lg:relative lg:z-auto transition-transform duration-300',
          isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        )}
      >
        {/* Header */}
        <div className="p-4 border-b border-gray-200">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-blue-500 rounded-lg flex items-center justify-center">
                <MessageSquare className="w-5 h-5 text-white" />
              </div>
              <h1 className="text-lg font-bold text-gray-900">Lyra Chat</h1>
            </div>
            <button
              onClick={onClose}
              className="lg:hidden p-1 hover:bg-gray-200 rounded"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <Button
            onClick={onNewChat}
            className="w-full bg-blue-500 hover:bg-blue-600 text-white gap-2"
          >
            <Plus className="w-4 h-4" />
            New Chat
          </Button>
        </div>

        {/* Conversations List */}
        <ScrollArea className="flex-1 h-[calc(100vh-120px)]">
          <div className="p-2">
            {conversations.length === 0 ? (
              <p className="text-sm text-gray-500 p-4 text-center">No conversations yet</p>
            ) : (
              conversations.map((conv) => (
                <div key={conv.id} className="mb-2">
                  <button
                    onClick={() => {
                      onSelectConversation(conv.id)
                      onClose()
                    }}
                    className={cn(
                      'w-full text-left p-3 rounded-lg transition-colors duration-200 group',
                      currentConversationId === conv.id
                        ? 'bg-blue-100 text-blue-900'
                        : 'text-gray-700 hover:bg-gray-200'
                    )}
                  >
                    <p className="text-sm font-medium truncate">
                      {conv.title}
                    </p>
                    <p className="text-xs text-gray-500 mt-1">
                      {getRelativeTime(conv.updatedAt)}
                    </p>
                  </button>
                </div>
              ))
            )}
          </div>
        </ScrollArea>
      </div>
    </>
  )
}

// Chat Area Component
function ChatArea({
  conversation,
  isLoading,
  onSendMessage,
}: {
  conversation: Conversation | null
  isLoading: boolean
  onSendMessage: (message: string) => void
}) {
  const [inputValue, setInputValue] = useState('')
  const [charCount, setCharCount] = useState(0)
  const scrollAreaRef = useRef<HTMLDivElement>(null)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  // Auto-scroll to latest message
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [conversation?.messages])

  // Handle input change
  const handleInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const value = e.target.value
    if (value.length <= 500) {
      setInputValue(value)
      setCharCount(value.length)
    }
  }

  // Handle send message
  const handleSendMessage = async () => {
    if (!inputValue.trim()) return

    const message = inputValue.trim()
    setInputValue('')
    setCharCount(0)
    onSendMessage(message)
  }

  // Handle key press
  const handleKeyPress = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSendMessage()
    }
  }

  // Auto-expand textarea
  const textareaRef = useRef<HTMLTextAreaElement>(null)
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto'
      textareaRef.current.style.height = Math.min(
        textareaRef.current.scrollHeight,
        200
      ) + 'px'
    }
  }, [inputValue])

  if (!conversation) {
    return (
      <div className="flex items-center justify-center h-screen bg-white">
        <div className="text-center">
          <MessageSquare className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 mb-2">
            Start a new conversation
          </h2>
          <p className="text-gray-500">
            Click "New Chat" to begin chatting with Lyra
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="flex flex-col h-screen bg-white">
      {/* Header */}
      <div className="border-b border-gray-200 p-4 bg-white">
        <h2 className="text-lg font-semibold text-gray-900">
          {conversation.title}
        </h2>
        <p className="text-sm text-gray-500">
          {conversation.messages.length} messages
        </p>
      </div>

      {/* Messages */}
      <ScrollArea className="flex-1 p-4 overflow-y-auto">
        <div>
          {conversation.messages.length === 0 ? (
            <div className="flex items-center justify-center h-full">
              <p className="text-gray-500">No messages yet. Start the conversation!</p>
            </div>
          ) : (
            conversation.messages.map((message) => (
              <MessageBubble key={message.id} message={message} />
            ))
          )}

          {isLoading && <TypingIndicator />}

          <div ref={messagesEndRef} />
        </div>
      </ScrollArea>

      {/* Input Bar */}
      <div className="border-t border-gray-200 p-4 bg-white">
        <div className="flex gap-2">
          <div className="flex-1">
            <textarea
              ref={textareaRef}
              value={inputValue}
              onChange={handleInputChange}
              onKeyPress={handleKeyPress}
              placeholder="Type your message..."
              className="w-full resize-none rounded-lg border border-gray-300 px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors"
              rows={1}
              disabled={isLoading}
            />
            {charCount > 450 && (
              <p className="text-xs text-orange-500 mt-1">
                {500 - charCount} characters remaining
              </p>
            )}
          </div>
          <Button
            onClick={handleSendMessage}
            disabled={!inputValue.trim() || isLoading}
            className="bg-blue-500 hover:bg-blue-600 text-white h-auto flex items-center justify-center"
          >
            <Send className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </div>
  )
}

// Main Page Component
export default function ChatPage() {
  const [conversations, setConversations] = useState<Conversation[]>([])
  const [currentConversationId, setCurrentConversationId] = useState<string | null>(
    null
  )
  const [isLoading, setIsLoading] = useState(false)
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const sessionIdRef = useRef<string>(generateId())

  // Load conversations from localStorage
  useEffect(() => {
    const saved = localStorage.getItem('lyra_conversations')
    if (saved) {
      try {
        const parsed = JSON.parse(saved)
        const conversations = parsed.map((conv: any) => ({
          ...conv,
          createdAt: new Date(conv.createdAt),
          updatedAt: new Date(conv.updatedAt),
          messages: conv.messages.map((msg: any) => ({
            ...msg,
            timestamp: new Date(msg.timestamp),
          })),
        }))
        setConversations(conversations)
        if (conversations.length > 0) {
          setCurrentConversationId(conversations[0].id)
        }
      } catch (error) {
        console.error('Failed to load conversations:', error)
        // Create sample conversations if load fails
        const samples = createSampleConversations()
        setConversations(samples)
        setCurrentConversationId(samples[0].id)
      }
    } else {
      // Create sample conversations on first load
      const samples = createSampleConversations()
      setConversations(samples)
      setCurrentConversationId(samples[0].id)
    }
  }, [])

  // Save conversations to localStorage
  useEffect(() => {
    localStorage.setItem('lyra_conversations', JSON.stringify(conversations))
  }, [conversations])

  // Get current conversation
  const currentConversation = conversations.find(
    (c) => c.id === currentConversationId
  ) || null

  // Handle new chat
  const handleNewChat = () => {
    const newConversation: Conversation = {
      id: generateId(),
      title: 'New Conversation',
      messages: [],
      createdAt: new Date(),
      updatedAt: new Date(),
    }
    setConversations([newConversation, ...conversations])
    setCurrentConversationId(newConversation.id)
    setSidebarOpen(false)
  }

  // Handle send message
  const handleSendMessage = async (message: string) => {
    if (!currentConversation) return

    // Add user message
    const userMessage: Message = {
      id: generateId(),
      role: 'user',
      content: message,
      timestamp: new Date(),
    }

    setConversations(
      conversations.map((conv) => {
        if (conv.id === currentConversationId) {
          return {
            ...conv,
            messages: [...conv.messages, userMessage],
            updatedAt: new Date(),
            title:
              conv.title === 'New Conversation'
                ? truncateText(message)
                : conv.title,
          }
        }
        return conv
      })
    )

    // Set loading state
    setIsLoading(true)

    try {
      // Call agent API
      const response = await fetch('/api/agent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message,
          agent_id: AGENT_ID,
          user_id: 'lyra-user',
          session_id: sessionIdRef.current,
        }),
      })

      const data = await response.json()

      if (data.success) {
        // Extract response text
        let responseText = ''
        if (typeof data.response === 'string') {
          responseText = data.response
        } else if (data.response && typeof data.response === 'object') {
          // If response is an object, try to extract message/content/text field
          responseText =
            data.response.message ||
            data.response.content ||
            data.response.text ||
            JSON.stringify(data.response)
        } else {
          responseText = String(data.response || 'No response received')
        }

        // Add assistant message
        const assistantMessage: Message = {
          id: generateId(),
          role: 'assistant',
          content: responseText,
          timestamp: new Date(),
        }

        setConversations(
          conversations.map((conv) => {
            if (conv.id === currentConversationId) {
              return {
                ...conv,
                messages: [...conv.messages, assistantMessage],
                updatedAt: new Date(),
              }
            }
            return conv
          })
        )
      } else {
        // Handle error
        const errorMessage: Message = {
          id: generateId(),
          role: 'assistant',
          content: `Error: ${data.error || 'Failed to get response'}`,
          timestamp: new Date(),
        }

        setConversations(
          conversations.map((conv) => {
            if (conv.id === currentConversationId) {
              return {
                ...conv,
                messages: [...conv.messages, errorMessage],
                updatedAt: new Date(),
              }
            }
            return conv
          })
        )
      }
    } catch (error) {
      const errorMessage: Message = {
        id: generateId(),
        role: 'assistant',
        content: `Error: ${error instanceof Error ? error.message : 'Network error'}`,
        timestamp: new Date(),
      }

      setConversations(
        conversations.map((conv) => {
          if (conv.id === currentConversationId) {
            return {
              ...conv,
              messages: [...conv.messages, errorMessage],
              updatedAt: new Date(),
            }
          }
          return conv
        })
      )
    } finally {
      setIsLoading(false)
    }
  }

  // Handle delete conversation
  const handleDeleteConversation = (id: string) => {
    const filtered = conversations.filter((c) => c.id !== id)
    setConversations(filtered)
    if (currentConversationId === id) {
      setCurrentConversationId(filtered.length > 0 ? filtered[0].id : null)
    }
  }

  return (
    <div className="flex h-screen bg-white">
      {/* Sidebar */}
      <Sidebar
        conversations={conversations}
        currentConversationId={currentConversationId}
        onSelectConversation={setCurrentConversationId}
        onNewChat={handleNewChat}
        onDeleteConversation={handleDeleteConversation}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      {/* Main Content */}
      <div className="flex-1 flex flex-col relative">
        {/* Mobile Header */}
        <div className="lg:hidden border-b border-gray-200 p-4 flex items-center gap-2 bg-white">
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="p-2 hover:bg-gray-100 rounded"
          >
            <Menu className="w-5 h-5" />
          </button>
          <h1 className="text-lg font-semibold text-gray-900">Lyra Chat</h1>
        </div>

        {/* Chat Area */}
        <ChatArea
          conversation={currentConversation}
          isLoading={isLoading}
          onSendMessage={handleSendMessage}
        />
      </div>
    </div>
  )
}
