import React, { useState } from 'react'

const API_BASE = import.meta.env.VITE_API_BASE || 'http://localhost:8000'

export default function App() {
  const [file, setFile] = useState(null)
  const [transcript, setTranscript] = useState('')
  const [prompt, setPrompt] = useState('Summarize in bullet points for executives with action items and owners.')
  const [summary, setSummary] = useState('')
  const [recipients, setRecipients] = useState('')
  const [subject, setSubject] = useState('Meeting Summary')

  const onUpload = async () => {
    if (!file) return alert('Please choose a file first')
    const form = new FormData()
    form.append('file', file)
    const res = await fetch(`${API_BASE}/api/upload`, { method: 'POST', body: form })
    const data = await res.json()
    if (data.error) return alert(data.error)
    setTranscript(data.transcript || '')
  }

  const onSummarize = async () => {
    if (!transcript.trim()) return alert('Please add transcript text (upload or paste).')
    const res = await fetch(`${API_BASE}/api/summarize`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ transcript, prompt })
    })
    const data = await res.json()
    if (data.error) return alert(data.error)
    setSummary(data.summary || '')
  }

  const onSendEmail = async () => {
    if (!recipients.trim()) return alert('Enter recipient emails, comma-separated')
    if (!summary.trim()) return alert('Generate or write a summary first')
    const res = await fetch(`${API_BASE}/api/send-email`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ recipients, subject, summary })
    })
    const data = await res.json()
    if (data.error) return alert(data.error)
    alert('Email sent!')
  }

  return (
    <div style={{ maxWidth: 900, margin: '24px auto', fontFamily: 'system-ui, sans-serif' }}>
      <h1>AI Meeting Notes Summarizer</h1>

      <section style={{ marginTop: 16, padding: 12, border: '1px solid #ccc' }}>
        <h3>1) Upload transcript (text files)</h3>
        <input type="file" accept=".txt,.md,.log" onChange={e => setFile(e.target.files?.[0] || null)} />
        <button onClick={onUpload} style={{ marginLeft: 8 }}>Upload & Load</button>
      </section>

      <section style={{ marginTop: 16, padding: 12, border: '1px solid #ccc' }}>
        <h3>2) Or paste transcript</h3>
        <textarea value={transcript} onChange={e => setTranscript(e.target.value)} placeholder="Paste transcript here..." rows={10} style={{ width: '100%' }} />
      </section>

      <section style={{ marginTop: 16, padding: 12, border: '1px solid #ccc' }}>
        <h3>3) Custom instruction / prompt</h3>
        <input value={prompt} onChange={e => setPrompt(e.target.value)} style={{ width: '100%' }} />
        <button onClick={onSummarize} style={{ marginTop: 8 }}>Generate Summary</button>
      </section>

      <section style={{ marginTop: 16, padding: 12, border: '1px solid #ccc' }}>
        <h3>4) Editable summary</h3>
        <textarea value={summary} onChange={e => setSummary(e.target.value)} rows={12} style={{ width: '100%' }} />
      </section>

      <section style={{ marginTop: 16, padding: 12, border: '1px solid #ccc' }}>
        <h3>5) Share via email</h3>
        <input value={subject} onChange={e => setSubject(e.target.value)} placeholder="Subject" style={{ width: '100%', marginBottom: 8 }} />
        <input value={recipients} onChange={e => setRecipients(e.target.value)} placeholder="recipient1@x.com, recipient2@y.com" style={{ width: '100%', marginBottom: 8 }} />
        <button onClick={onSendEmail}>Send Email</button>
      </section>

      {/* <p style={{ marginTop: 16, color: '#666' }}>Set VITE_API_BASE to your backend URL for production.</p> */}
    </div>
  )
}
