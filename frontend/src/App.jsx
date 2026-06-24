import { useState } from "react"
import "./App.css"

function App() {
  const [activeTab, setActiveTab] = useState("chat")
  const [input, setInput] = useState("")
  const [messages, setMessages] = useState([
    { role: "assistant", content: "Hi! I am your AI Career Assistant. How can I help you today?" }
  ])
  const [loading, setLoading] = useState(false)

  const systemPrompts = {
    chat: "You are a helpful AI career assistant. Give practical, honest career advice.",
    resume: "You are an expert resume reviewer. Analyze the resume and give specific, actionable feedback on structure, content, ATS optimization, and improvements.",
    interview: "You are an expert interview coach. Generate interview questions for the role mentioned and provide model answers. Be specific and practical.",
    jd: "You are a career strategist. Analyze the job description provided, identify key skills required, and give the user tips on how to tailor their resume and prepare for that role.",
  }

  const placeholders = {
    chat: "Ask me anything about your career...",
    resume: "Paste your resume text here and I will review it...",
    interview: "Tell me the job role e.g. Frontend Developer at a startup...",
    jd: "Paste the job description here...",
  }

  const tabs = [
    { id: "chat", label: "💬 Career Chat" },
    { id: "resume", label: "📄 Resume Review" },
    { id: "interview", label: "🎤 Interview Prep" },
    { id: "jd", label: "🔍 Job Analyzer" },
  ]

  const sendMessage = async () => {
    if (!input.trim()) return
    const userMessage = { role: "user", content: input }
    const updatedMessages = [...messages, userMessage]
    setMessages(updatedMessages)
    setInput("")
    setLoading(true)

    try {
      const response = await fetch("https://ai-career-assistant-j34k.onrender.com/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          system: systemPrompts[activeTab],
          messages: updatedMessages,
        }),
      })
      const data = await response.json()
      setMessages([...updatedMessages, { role: "assistant", content: data.reply }])
    } catch {
      setMessages([...updatedMessages, { role: "assistant", content: "Something went wrong. Please try again." }])
    }
    setLoading(false)
  }

  const handleTabChange = (tabId) => {
    setActiveTab(tabId)
    setMessages([{ role: "assistant", content: "Hi! I am your AI Career Assistant. How can I help you today?" }])
    setInput("")
  }

  return (
    <div className="app">
      <header className="header">
        <h1>🚀 AI Career Assistant</h1>
        <p>Your personal guide for resumes, interviews and career growth</p>
      </header>

      <div className="tabs">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            className={activeTab === tab.id ? "tab-btn active" : "tab-btn"}
            onClick={() => handleTabChange(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="chat-box">
        {messages.map((msg, i) => (
          <div key={i} className={msg.role === "user" ? "message user" : "message assistant"}>
            <span className="bubble">{msg.content}</span>
          </div>
        ))}
        {loading && (
          <div className="message assistant">
            <span className="bubble typing">Thinking...</span>
          </div>
        )}
      </div>

      <div className="input-area">
        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={placeholders[activeTab]}
          rows={3}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault()
              sendMessage()
            }
          }}
        />
        <button onClick={sendMessage} disabled={loading}>
          {loading ? "..." : "Send"}
        </button>
      </div>
    </div>
  )
}

export default App