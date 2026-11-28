
import { useEffect, useState } from 'react'
import {
  LayoutDashboard, MessageCircle, Users, Bot, Settings,
  Bell, Search, Plus, Send, Sparkles, Phone, Video,
  MoreHorizontal, MapPin, Wallet, Target, Pause, Play,
  Clock3, CheckCheck, ArrowUpRight, Paperclip, Smile,
  ShieldCheck, ChevronDown, RotateCcw
} from 'lucide-react'

const initialLeads = [
  {
    id: 1,
    name: 'Rahul Sharma',
    initials: 'RS',
    color: '#2563EB',
    business: 'QSR Franchise',
    location: 'Indore',
    budget: '₹25–30 lakh',
    intent: 'High',
    status: 'AI Active',
    time: '10:42 AM',
    messages: [
      { from: 'lead', text: 'Hi, I saw your advertisement about franchise opportunities.', time: '10:35 AM' },
      { from: 'ai', text: 'Hello Rahul! Thanks for reaching out. Are you interested in exploring a food or QSR franchise?', time: '10:36 AM' },
      { from: 'lead', text: 'Yes, I am interested in opening a QSR franchise in Indore.', time: '10:39 AM' },
      { from: 'lead', text: 'My investment budget is around 25 to 30 lakh.', time: '10:42 AM' }
    ]
  },
  {
    id: 2,
    name: 'Priya Mehta',
    initials: 'PM',
    color: '#A855F7',
    business: 'Fitness / Gym',
    location: 'Bhopal',
    budget: '₹40–50 lakh',
    intent: 'High',
    status: 'Needs Attention',
    time: '10:28 AM',
    messages: [
      { from: 'lead', text: 'I want to start a gym franchise. Can someone explain the investment?', time: '10:28 AM' }
    ]
  },
  {
    id: 3,
    name: 'Amit Verma',
    initials: 'AV',
    color: '#0D9488',
    business: 'EV Servicing',
    location: 'Pune',
    budget: 'Not provided',
    intent: 'Medium',
    status: 'AI Active',
    time: '09:54 AM',
    messages: [
      { from: 'lead', text: 'Do you have opportunities in EV two-wheeler servicing?', time: '09:54 AM' }
    ]
  },
  {
    id: 4,
    name: 'Sneha Kapoor',
    initials: 'SK',
    color: '#D97706',
    business: 'Fashion Retail',
    location: 'Mumbai',
    budget: '₹15–20 lakh',
    intent: 'Low',
    status: 'Human Owned',
    time: 'Yesterday',
    messages: [
      { from: 'lead', text: 'I would like to know more about your fashion retail options.', time: 'Yesterday' }
    ]
  }
]

const filters = ['All leads', 'AI Active', 'Needs Attention', 'Human Owned']

function App() {
const [leads, setLeads] = useState(() => {
  try {
    const saved = localStorage.getItem('scale100x_leads')
    return saved ? JSON.parse(saved) : initialLeads
  } catch {
    return initialLeads
  }
})
  const [selectedId, setSelectedId] = useState(() => {
  const saved = localStorage.getItem('scale100x_selectedId')
  return saved ? Number(saved) : 1
})
  const [filter, setFilter] = useState('All leads')
  const [search, setSearch] = useState('')
  const [draft, setDraft] = useState('')
  const [clientDraft, setClientDraft] = useState('')
  const [isAiReplying, setIsAiReplying] = useState(false)
  const [isClientSimulatorOpen, setIsClientSimulatorOpen] = useState(false)
  const [suggestion, setSuggestion] = useState('')
  const [isNewClientOpen, setIsNewClientOpen] = useState(false)
  const [newClient, setNewClient] = useState({
    name: '', phone: '', business: '', location: '',
    budget: '', source: 'Website', firstMessage: ''
  })
const [activity, setActivity] = useState(() => {
  try {
    const saved = localStorage.getItem('scale100x_activity')
    return saved ? JSON.parse(saved) : [
      'AI qualified Rahul Sharma as a high-intent lead',
      'New enquiry received from Priya Mehta',
      'Sneha Kapoor assigned to a sales consultant'
    ]
  } catch {
    return []
  }
})

useEffect(() => {
  localStorage.setItem('scale100x_leads', JSON.stringify(leads))
}, [leads])

useEffect(() => {
  localStorage.setItem('scale100x_activity', JSON.stringify(activity))
}, [activity])

useEffect(() => {
  localStorage.setItem('scale100x_selectedId', selectedId)
}, [selectedId])
  const qualifyLead = (lead) => {
    const conversation = (lead.messages || [])
      .filter(message => message.from === 'lead')
      .map(message => message.text || '')
      .join(' ')
      .toLowerCase()

    let score = 0

    // Completeness of the lead profile
    if (lead.business) score += 20
    if (lead.budget && lead.budget !== 'Not provided') score += 25
    if (lead.location) score += 15

    // Buying signals found in the lead's own messages
    const buyingSignals = ['interested', 'investment', 'budget', 'open', 'franchise', 'ready']
    buyingSignals.forEach(keyword => {
      if (conversation.includes(keyword)) score += 7
    })

    score = Math.min(score, 100)

    let intent = 'Low'
    if (score >= 70) intent = 'High'
    else if (score >= 40) intent = 'Medium'

    let recommendation = 'Continue nurturing the lead and learn more about their goals'
    if (intent === 'High') {
      recommendation = 'Prioritise this lead and schedule a call with a sales consultant'
    } else if (intent === 'Medium') {
      recommendation = 'Ask about investment readiness and preferred launch timeline'
    }

    return { score, intent, recommendation }
  }

  const selected = leads.find(lead => lead.id === selectedId)
  const selectedQualification = selected ? qualifyLead(selected) : null
  const geminiCategory = selected?.leadIntelligence?.category || ''
  const intentByCategory = { Hot: 'High', Warm: 'Medium', Cold: 'Low', Unqualified: 'Low', 'Human Review': 'Medium' }
  const displayedIntent = intentByCategory[geminiCategory] || selected?.intent || selectedQualification?.intent || 'Not assessed'
  const displayedRecommendation = selected?.leadIntelligence?.recommendedNextAction || selectedQualification?.recommendation || 'Awaiting AI assessment'

  const visibleLeads = leads.filter(lead => {
    const matchesFilter = filter === 'All leads' || lead.status === filter
    const matchesSearch = lead.name.toLowerCase().includes(search.toLowerCase())
    return matchesFilter && matchesSearch
  })

  function updateLead(id, updates) {
    setLeads(current => current.map(lead =>
      lead.id === id ? { ...lead, ...updates } : lead
    ))
  }

  function restoreDemoEnvironment() {
    if (isAiReplying) {
      window.alert('Please wait for the current AI response to finish before resetting.')
      return
    }

    const confirmed = window.confirm(
      'Restore the demo environment? This removes all newly added clients, messages, conversations and activity, and restores the original four sample clients to their default states.'
    )
    if (!confirmed) return

    setLeads(initialLeads.map(lead => ({ ...lead, messages: [...lead.messages] })))
    setActivity([
      'AI qualified Rahul Sharma as a high-intent lead',
      'New enquiry received from Priya Mehta',
      'Sneha Kapoor assigned to a sales consultant'
    ])
    setSelectedId(1)
    setFilter('All leads')
    setSearch('')
    setDraft('')
    setClientDraft('')
    setSuggestion('')
    setIsClientSimulatorOpen(false)
    setIsNewClientOpen(false)
    setNewClient({
      name: '', phone: '', business: '', location: '',
      budget: '', source: 'Website', firstMessage: ''
    })
  }

  function createNewClient(event) {
    event.preventDefault()
    if (!newClient.name.trim()) return

    const nextId = Math.max(0, ...leads.map(lead => Number(lead.id) || 0)) + 1
    const name = newClient.name.trim()
    const initials = name.split(/\\s+/).slice(0, 2).map(part => part[0]).join('').toUpperCase()
    const colors = ['#2563EB', '#A855F7', '#0D9488', '#D97706', '#DB2777', '#0891B2']
    const lead = {
      id: nextId,
      name,
      initials: initials || 'NC',
      color: colors[(nextId - 1) % colors.length],
      phone: newClient.phone.trim(),
      business: newClient.business,
      location: newClient.location.trim() || 'Not provided',
      budget: newClient.budget.trim() || 'Not provided',
      source: newClient.source,
      intent: 'Low',
      status: 'AI Active',
      time: 'Just now',
      messages: []
    }

    setLeads(current => [...current, lead])
    setSelectedId(nextId)
    setFilter('All leads')
    setSearch('')
    setClientDraft('')
    setDraft('')
    setSuggestion('')
    setIsClientSimulatorOpen(true)
    setIsNewClientOpen(false)
    addActivity(`New client added: ${name}`)

    const firstMessage = newClient.firstMessage.trim()
    setNewClient({
      name: '', phone: '', business: '', location: '',
      budget: '', source: 'Website', firstMessage: ''
    })

    if (firstMessage) {
      sendClientMessage(firstMessage, lead)
    }
  }

  function addActivity(message) {
    setActivity(current => [message, ...current].slice(0, 6))
  }

  function sendMessage() {
    if (!draft.trim() || !selected) return
    if (selected.status !== 'Human Owned') return

    const message = {
      from: 'human',
      text: draft.trim(),
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }

    updateLead(selected.id, {
      messages: [...selected.messages, message]
    })

    addActivity(`Manual reply sent to ${selected.name}`)
    setDraft('')
    setSuggestion('')
  }

  function extractLeadDetails(text, lead) {
    const lowerText = text.toLowerCase()
    const updates = {}

    // Recognise common franchise categories from the customer's own words.
    if (/\b(gym|fitness)\b/.test(lowerText)) updates.business = 'Fitness / Gym'
    else if (/\b(qsr|restaurant|food|cafe|quick service)\b/.test(lowerText)) updates.business = 'QSR Franchise'
    else if (/\b(ev|electric vehicle|two.?wheeler|scooter)\b/.test(lowerText)) updates.business = 'EV Servicing'
    else if (/\b(fashion|clothing|apparel|garment)\b/.test(lowerText)) updates.business = 'Fashion Retail'

    // Recognise a small set of common Indian city names for this demo.
    const cities = ['Mumbai', 'Pune', 'Indore', 'Bhopal', 'Delhi', 'Bengaluru', 'Hyderabad', 'Ahmedabad', 'Jaipur', 'Nagpur', 'Nashik', 'Chennai', 'Kolkata']
    const matchedCity = cities.find(city => new RegExp(`\\b${city}\\b`, 'i').test(text))
    if (matchedCity) updates.location = matchedCity

    // Capture a single budget or a range expressed in lakh/lakhs/lac.
    const rangeMatch = text.match(/(?:₹|rs\.?\s*)?(\d+(?:\.\d+)?)\s*(?:-|to)\s*(\d+(?:\.\d+)?)\s*(lakh|lakhs|lac|lacs)/i)
    const singleMatch = text.match(/(?:₹|rs\.?\s*)?(\d+(?:\.\d+)?)\s*(lakh|lakhs|lac|lacs)/i)
    if (rangeMatch) {
      updates.budget = `₹${rangeMatch[1]}–${rangeMatch[2]} lakh`
    } else if (singleMatch) {
      updates.budget = `₹${singleMatch[1]} lakh`
    }

    return { ...lead, ...updates }
  }

  async function sendClientMessage(messageOverride = null, leadOverride = null) {
    const targetLead = leadOverride || selected
    const incomingText = messageOverride ?? clientDraft.trim()

    if (!incomingText || !targetLead || isAiReplying) return

    const now = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    const incomingMessage = {
      from: 'lead',
      text: incomingText,
      time: now
    }

    const updatedLead = extractLeadDetails(incomingText, targetLead)
    const messages = [...targetLead.messages, incomingMessage]
    const escalationTerms = [
      'speak to a person', 'human agent', 'call me urgently',
      'complaint', 'complain', 'not happy', 'legal', 'refund',
      'cancel', 'fraud', 'manager'
    ]
    const needsHuman = escalationTerms.some(term => incomingText.toLowerCase().includes(term))

    // Save the incoming customer message immediately, even if the AI request fails.
    const shouldAskAI = targetLead.status === 'AI Active' && !needsHuman
    updateLead(targetLead.id, {
      ...updatedLead,
      messages,
      time: now,
      status: needsHuman && targetLead.status === 'AI Active'
        ? 'Needs Attention'
        : targetLead.status
    })

    if (!messageOverride) setClientDraft('')
    setSuggestion('')

    if (needsHuman && targetLead.status === 'AI Active') {
      addActivity(`${targetLead.name} message flagged for human attention`)
      return
    }

    if (!shouldAskAI) {
      addActivity(`${targetLead.name} sent an incoming message`)
      return
    }

    setIsAiReplying(true)
    try {
const response = await fetch('https://scale100x-agent-desk.onrender.com/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: incomingText,
          lead: updatedLead,
          conversation: messages.slice(-12)
        })
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'The AI service could not respond.')
      }

      if (!data.reply || typeof data.reply !== 'string') {
        throw new Error('The AI returned an empty response.')
      }

      const aiMessage = {
        from: 'ai',
        text: data.reply.trim(),
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }

      // Apply Gemini's extracted profile fields to the lead record.
      const intelligence = data.leadIntelligence || {}
      const extracted = intelligence.extractedFields || {}
      const intentByCategory = {
        Hot: 'High',
        Warm: 'Medium',
        Cold: 'Low',
        Unqualified: 'Low',
        'Human Review': 'Medium'
      }
      const profileUpdates = {}
      if (typeof extracted.business === 'string' && extracted.business.trim()) {
        profileUpdates.business = extracted.business.trim()
      }
      if (typeof extracted.location === 'string' && extracted.location.trim()) {
        profileUpdates.location = extracted.location.trim()
      }
      if (typeof extracted.budget === 'string' && extracted.budget.trim()) {
        profileUpdates.budget = extracted.budget.trim()
      }
      if (typeof extracted.timeline === 'string' && extracted.timeline.trim()) {
        profileUpdates.timeline = extracted.timeline.trim()
      }
      if (typeof extracted.experience === 'string' && extracted.experience.trim()) {
        profileUpdates.experience = extracted.experience.trim()
      }
      if (intentByCategory[intelligence.category]) {
        profileUpdates.intent = intentByCategory[intelligence.category]
      }

      // Update the latest lead state so profile fields and chat persist together.
      setLeads(current => current.map(lead =>
        lead.id === targetLead.id
          ? {
              ...lead,
              ...profileUpdates,
              leadIntelligence: intelligence,
              messages: [...lead.messages, aiMessage],
              time: aiMessage.time
            }
          : lead
      ))

      addActivity(`Gemini generated a reply for ${targetLead.name}`)
    } catch (error) {
      console.error('AI reply failed:', error)
      const errorMessage = {
        from: 'system',
        text: `AI reply failed: ${error.message}. Check that your backend is running and try again.`,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }

      setLeads(current => current.map(lead =>
        lead.id === targetLead.id
          ? { ...lead, messages: [...lead.messages, errorMessage] }
          : lead
      ))
      addActivity(`Gemini could not reply to ${targetLead.name}`)
    } finally {
      setIsAiReplying(false)
    }
  }


  function takeover() {
    if (!selected) return
    updateLead(selected.id, { status: 'Human Owned' })
    addActivity(`${selected.name} conversation taken over by a human`)
  }

  function resumeAI() {
    if (!selected) return
    updateLead(selected.id, { status: 'AI Active' })
    addActivity(`AI handling resumed for ${selected.name}`)
  }

  return (
    <div className="min-h-screen bg-[#0A0A0F] text-[#F5F5F7] flex">
      {isNewClientOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
          <form onSubmit={createNewClient} className="w-full max-w-xl max-h-[90vh] overflow-y-auto rounded-2xl border border-white/10 bg-[#15151E] p-5 shadow-2xl">
            <div className="flex items-start justify-between gap-4 mb-5">
              <div>
                <h2 className="text-lg font-semibold">Add a new client</h2>
                <p className="text-xs text-gray-500 mt-1">Create a fresh lead and start a new conversation.</p>
              </div>
              <button type="button" onClick={() => setIsNewClientOpen(false)} className="text-gray-400 hover:text-white text-xl" aria-label="Close">×</button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="text-xs text-gray-400">Client name *
                <input required value={newClient.name} onChange={e => setNewClient(v => ({ ...v, name: e.target.value }))} placeholder="e.g. Arjun Patel" className="mt-1 w-full bg-[#0A0A0F] border border-white/10 rounded-lg px-3 py-2.5 text-sm text-white outline-none focus:border-blue-500"/>
              </label>
              <label className="text-xs text-gray-400">WhatsApp / phone number
                <input value={newClient.phone} onChange={e => setNewClient(v => ({ ...v, phone: e.target.value }))} placeholder="+91..." className="mt-1 w-full bg-[#0A0A0F] border border-white/10 rounded-lg px-3 py-2.5 text-sm text-white outline-none focus:border-blue-500"/>
              </label>
              <label className="text-xs text-gray-400">Business interest
                <select value={newClient.business} onChange={e => setNewClient(v => ({ ...v, business: e.target.value }))} className="mt-1 w-full bg-[#0A0A0F] border border-white/10 rounded-lg px-3 py-2.5 text-sm text-white outline-none">
                  <option value="">Select business interest (optional)</option><option>QSR Franchise</option><option>Fitness / Gym</option><option>EV Servicing</option><option>Fashion Retail</option><option>Other / Exploring</option>
                </select>
              </label>
              <label className="text-xs text-gray-400">Preferred city
                <input value={newClient.location} onChange={e => setNewClient(v => ({ ...v, location: e.target.value }))} placeholder="e.g. Pune" className="mt-1 w-full bg-[#0A0A0F] border border-white/10 rounded-lg px-3 py-2.5 text-sm text-white outline-none focus:border-blue-500"/>
              </label>
              <label className="text-xs text-gray-400">Investment budget
                <input value={newClient.budget} onChange={e => setNewClient(v => ({ ...v, budget: e.target.value }))} placeholder="e.g. ₹20–30 lakh" className="mt-1 w-full bg-[#0A0A0F] border border-white/10 rounded-lg px-3 py-2.5 text-sm text-white outline-none focus:border-blue-500"/>
              </label>
              <label className="text-xs text-gray-400">Lead source
                <select value={newClient.source} onChange={e => setNewClient(v => ({ ...v, source: e.target.value }))} className="mt-1 w-full bg-[#0A0A0F] border border-white/10 rounded-lg px-3 py-2.5 text-sm text-white outline-none">
                  <option>Website</option><option>Instagram</option><option>Facebook</option><option>Referral</option><option>WhatsApp</option><option>Other</option>
                </select>
              </label>
            </div>
            <label className="block text-xs text-gray-400 mt-3">First message (optional)
              <textarea value={newClient.firstMessage} onChange={e => setNewClient(v => ({ ...v, firstMessage: e.target.value }))} rows={3} placeholder="Enter the first message as if the client sent it. Gemini will reply automatically." className="mt-1 w-full bg-[#0A0A0F] border border-white/10 rounded-lg px-3 py-2.5 text-sm text-white outline-none resize-y focus:border-blue-500"/>
            </label>
            <div className="flex justify-end gap-2 mt-5">
              <button type="button" onClick={() => setIsNewClientOpen(false)} className="px-4 py-2 rounded-lg border border-white/10 text-sm text-gray-300">Cancel</button>
              <button type="submit" className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-sm font-medium">Create client</button>
            </div>
          </form>
        </div>
      )}
      <aside className="hidden lg:flex w-[230px] shrink-0 border-r border-white/10 flex-col p-5">
        <div className="flex items-center gap-3 mb-10">
          <div className="w-9 h-9 rounded-xl bg-blue-600 flex items-center justify-center font-bold">S</div>
          <div>
            <div className="font-bold tracking-tight">Scale100x</div>
            <div className="text-xs text-gray-500">AI Agent Desk</div>
          </div>
        </div>

        <div className="text-[10px] text-gray-500 font-semibold tracking-[2px] mb-3">WORKSPACE</div>
        <nav className="space-y-1">
          <button className="nav-item"><LayoutDashboard size={17}/> Overview</button>
          <button className="nav-item active"><MessageCircle size={17}/> Conversations <span className="ml-auto text-xs bg-blue-500/20 text-blue-400 px-2 py-0.5 rounded-full">{leads.length}</span></button>
          <button className="nav-item"><Users size={17}/> Leads</button>
          <button className="nav-item"><Bot size={17}/> AI Agents</button>
        </nav>

        <div className="text-[10px] text-gray-500 font-semibold tracking-[2px] mt-10 mb-3">PREFERENCES</div>
        <button className="nav-item"><Settings size={17}/> Settings</button>

        <div className="mt-auto rounded-xl border border-white/10 bg-[#111118] p-3">
          <div className="flex items-center gap-2 text-sm font-medium">
            <span className="w-2 h-2 rounded-full bg-emerald-400"/>
            System operational
          </div>
          <p className="text-xs text-gray-500 mt-2">Prototype environment · Sample data</p>
        </div>
      </aside>

      <main className="flex-1 min-w-0">
        <header className="h-[70px] border-b border-white/10 px-5 lg:px-8 flex items-center justify-between">
          <div>
            <div className="text-sm text-gray-400">Workspace / Sales</div>
            <h1 className="text-lg font-semibold">Conversations</h1>
          </div>
          <div className="flex items-center gap-4">
            <span className="hidden sm:flex items-center gap-2 text-xs text-emerald-400">
              <span className="w-2 h-2 rounded-full bg-emerald-400"/> All systems active
            </span>
            <button className="text-gray-400 hover:text-white"><Bell size={19}/></button>
            <div className="w-9 h-9 rounded-full bg-blue-600 flex items-center justify-center text-sm font-semibold">KM</div>
          </div>
        </header>

        <div className="p-5 lg:p-8 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-2xl font-semibold tracking-tight">Sales inbox</h2>
              <p className="text-sm text-gray-500 mt-1">Manage enquiries and AI-assisted conversations.</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button onClick={() => setIsNewClientOpen(true)} className="flex items-center gap-2 bg-blue-600 hover:bg-blue-500 px-4 py-2.5 rounded-lg text-sm font-medium">
                <Plus size={16}/> New client
              </button>
              <button onClick={restoreDemoEnvironment} className="flex items-center gap-2 border border-rose-500/30 text-rose-300 hover:bg-rose-500/10 px-4 py-2.5 rounded-lg text-sm font-medium">
                <RotateCcw size={15}/> Restore demo
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Metric title="Total leads" value={leads.length} detail="Saved client conversations" icon={<Users size={18}/>} />
            <Metric title="AI active" value={leads.filter(l => l.status === 'AI Active').length} detail="Currently AI managed" icon={<Bot size={18}/>} />
            <Metric title="Needs attention" value={leads.filter(l => l.status === 'Needs Attention').length} detail="Requires consultant review" icon={<Clock3 size={18}/>} />
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-[310px_minmax(300px,1fr)_280px] border border-white/10 rounded-2xl overflow-hidden min-h-[650px] xl:h-[680px] xl:min-h-0 bg-[#111118]">
            <section className="border-b xl:border-b-0 xl:border-r border-white/10 flex flex-col min-w-0">
              <div className="p-4 border-b border-white/10">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="font-semibold">Inbox <span className="text-gray-500 text-sm">({leads.length})</span></h3>
                  <MoreHorizontal size={19} className="text-gray-500"/>
                </div>
                <div className="relative">
                  <Search size={16} className="absolute left-3 top-3 text-gray-500"/>
                  <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search leads..." className="w-full bg-[#0A0A0F] border border-white/10 rounded-lg py-2.5 pl-9 pr-3 text-sm outline-none focus:border-blue-500"/>
                </div>
                <div className="flex gap-2 overflow-x-auto mt-3 pb-1">
                  {filters.map(item => (
                    <button key={item} onClick={() => setFilter(item)} className={`whitespace-nowrap text-[11px] px-2.5 py-1.5 rounded-md ${filter === item ? 'bg-blue-600 text-white' : 'bg-white/5 text-gray-400 hover:bg-white/10'}`}>
                      {item}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex-1">
                {visibleLeads.map(lead => (
                  <button key={lead.id} onClick={() => { setSelectedId(lead.id); setSuggestion('') }} className={`w-full text-left p-4 border-b border-white/5 hover:bg-white/[0.04] ${selectedId === lead.id ? 'bg-blue-500/[0.09] border-l-2 border-l-blue-500' : ''}`}>
                    <div className="flex items-center gap-3">
                      <Avatar lead={lead}/>
                      <div className="flex-1 min-w-0">
                        <div className="flex justify-between gap-2">
                          <span className="text-sm font-medium truncate">{lead.name}</span>
                          <span className="text-[10px] text-gray-500 shrink-0">{lead.time}</span>
                        </div>
                        <p className="text-xs text-gray-500 truncate mt-1">{lead.messages.at(-1)?.text}</p>
                      </div>
                    </div>
                    <div className="flex items-center justify-between mt-3 pl-12">
                      <Status status={lead.status}/>
                      <span className={`text-[10px] ${qualifyLead(lead).intent === 'High' ? 'text-emerald-400' : qualifyLead(lead).intent === 'Medium' ? 'text-amber-400' : 'text-gray-500'}`}>{qualifyLead(lead).intent} intent</span>
                    </div>
                  </button>
                ))}
                {visibleLeads.length === 0 && <p className="text-sm text-gray-500 p-5">No matching leads found.</p>}
              </div>
            </section>

            {selected ? (
              <section className="flex flex-col min-w-0 h-[680px] min-h-0 max-h-[680px] border-b xl:border-b-0 xl:border-r border-white/10">
                <div className="p-4 border-b border-white/10 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-3 min-w-0">
                    <Avatar lead={selected}/>
                    <div className="min-w-0">
                      <h3 className="font-semibold text-sm truncate">{selected.name}</h3>
                      <p className="text-xs text-gray-500">{selected.business} · {selected.location}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 text-gray-400">

                    <Phone size={17}/>
                    <Video size={17}/>
                    <MoreHorizontal size={19}/>
                  </div>
                </div>

                <div className="flex-1 min-h-0 p-4 space-y-4 overflow-y-auto overscroll-contain">
                  <div className="text-center"><span className="text-[10px] text-gray-500 bg-white/5 px-3 py-1 rounded-full">Today · WhatsApp conversation</span></div>
                  {selected.messages.map((message, index) => (
                    <div key={index} className={`flex ${message.from === 'lead' ? 'justify-start' : 'justify-end'}`}>
                      <div className={`max-w-[85%] rounded-2xl px-4 py-3 ${message.from === 'lead' ? 'bg-[#20202B] rounded-tl-sm' : 'bg-blue-600/90 rounded-tr-sm'}`}>
                        <p className="text-sm leading-relaxed">{message.text}</p>
                        <div className="flex justify-end items-center gap-1 mt-2 text-[10px] text-white/60">{message.time} {message.from !== 'lead' && <CheckCheck size={12}/>}</div>
                      </div>
                    </div>
                  ))}
                  {suggestion && (
                    <div className="border border-blue-500/30 bg-blue-500/[0.07] rounded-xl p-3">
                      <div className="flex items-center gap-2 text-blue-400 text-xs font-semibold mb-2"><Sparkles size={14}/> AI SUGGESTED REPLY</div>
                      <p className="text-sm text-gray-200">{suggestion}</p>
                      <div className="flex gap-2 mt-3">
                        <button onClick={() => setDraft(suggestion)} className="text-xs bg-blue-600 px-3 py-1.5 rounded-md">Use reply</button>
                        <button onClick={() => setSuggestion('')} className="text-xs text-gray-400 px-2">Dismiss</button>
                      </div>
                    </div>
                  )}
                </div>

                <div className="px-4 pt-3 border-t border-white/10">
                  <button
                    onClick={() => setIsClientSimulatorOpen(open => !open)}
                    aria-expanded={isClientSimulatorOpen}
                    className="w-full flex items-center justify-between gap-3 py-2 text-left group"
                  >
                    <span className="flex items-center gap-2">
                      <span className="w-7 h-7 rounded-lg bg-emerald-500/10 text-emerald-400 flex items-center justify-center">
                        <MessageCircle size={15} />
                      </span>
                      <span>
                        <span className="block text-xs font-medium text-gray-300 group-hover:text-white">Test incoming message</span>
                        <span className="block text-[10px] text-gray-500 mt-0.5">Simulate a message from {selected.name}</span>
                      </span>
                      <span className="text-[9px] text-gray-500 border border-white/10 rounded-full px-2 py-1">TEST</span>
                    </span>
                    <ChevronDown size={16} className={`text-gray-500 transition-transform ${isClientSimulatorOpen ? 'rotate-180' : ''}`} />
                  </button>

                  {isClientSimulatorOpen && (
                    <div className="pb-3 pt-1">
                      <div className="flex gap-2 items-end">
                        <textarea
                          value={clientDraft}
                          onChange={e => setClientDraft(e.target.value)}
                          onKeyDown={e => {
                            if (e.key === 'Enter' && !e.shiftKey) {
                              e.preventDefault()
                              sendClientMessage()
                            }
                          }}
                          placeholder="Type a message as the client..."
                          rows={2}
                          className="flex-1 bg-[#0A0A0F] border border-white/10 rounded-lg px-3 py-2 resize-none outline-none text-sm focus:border-emerald-500/50"
                        />
                        <button
                          onClick={() => sendClientMessage()}
                          disabled={!clientDraft.trim() || isAiReplying}
                          className="px-3 py-2.5 bg-emerald-600 hover:bg-emerald-500 rounded-lg text-xs font-medium disabled:opacity-30 disabled:cursor-not-allowed"
                        >
                          {isAiReplying ? 'Gemini is replying…' : 'Send as client'}
                        </button>
                      </div>
                      <p className="text-[10px] text-gray-600 mt-2">Demo only — incoming messages are simulated. Gemini replies when AI Active; Needs Attention and Human Owned conversations are not auto-replied to.</p>
                    </div>
                  )}
                </div>

                <div className="p-4 border-t border-white/10">
                  <div className="flex gap-2 items-end bg-[#0A0A0F] border border-white/10 rounded-xl p-2">
                    <button className="p-2 text-gray-500"><Paperclip size={17}/></button>
                    <textarea
  value={draft}
  onChange={e => setDraft(e.target.value)}
  placeholder={selected.status === 'Human Owned' ? 'Write a message...' : 'Take over to send messages...'}
  rows={2}
  disabled={selected.status !== 'Human Owned'}
  className="flex-1 bg-transparent resize-none outline-none text-sm py-2 disabled:opacity-40"
/>
                    <button
  onClick={sendMessage}
  disabled={selected.status !== 'Human Owned' || !draft.trim()}
  className="p-2.5 bg-blue-600 hover:bg-blue-500 rounded-lg disabled:opacity-30 disabled:cursor-not-allowed"
>
  <Send size={16}/>
</button>
                  </div>
                  <div className="flex justify-between mt-3">
                    <span className="flex items-center gap-2 text-xs text-gray-500"><Bot size={14}/> Gemini replies automatically to incoming messages</span>
                    <span className="text-[10px] text-gray-600">Sample environment</span>
                  </div>
                </div>
              </section>
            ) : (
              <div className="p-8 flex items-center justify-center text-gray-500">Select a lead to view the conversation.</div>
            )}

            <aside className="p-4 space-y-5">
              {selected && <>
                <div className="flex items-center justify-between">
                  <h3 className="font-semibold text-sm">Lead intelligence</h3>
                  <MoreHorizontal size={18} className="text-gray-500"/>
                </div>
                <div className="flex items-center gap-3">
                  <Avatar lead={selected}/>
                  <div>
                    <div className="text-sm font-semibold">{selected.name}</div>
                    <div className="text-xs text-gray-500">Prospective franchise partner</div>
                  </div>
                </div>
                <div className="space-y-4">
                  <Info icon={<Target size={15}/>} label="Business interest" value={selected.business || 'Not identified yet'}/>
                  <Info icon={<MapPin size={15}/>} label="Preferred location" value={selected.location || 'Not identified yet'}/>
                  <Info icon={<Wallet size={15}/>} label="Investment budget" value={selected.budget || 'Not provided'}/>
                  <Info icon={<Clock3 size={15}/>} label="Preferred launch timeline" value={selected.timeline || 'Not identified yet'}/>
                  <Info icon={<Users size={15}/>} label="Business experience" value={selected.experience || 'Not identified yet'}/>
                  <Info icon={<Sparkles size={15}/>} label="Gemini lead category" value={geminiCategory || 'Awaiting AI assessment'}/>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] text-gray-500">AI qualification score</span>
                      <span className="text-sm font-semibold tabular-nums">{selectedQualification.score}/100</span>
                    </div>
                    <div className="h-2 rounded-full bg-white/10 overflow-hidden">
                      <div
                        className={`h-full rounded-full ${displayedIntent === 'High' ? 'bg-emerald-500' : displayedIntent === 'Medium' ? 'bg-amber-400' : 'bg-gray-500'}`}
                        style={{ width: `${selectedQualification.score}%` }}
                      />
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] text-gray-500">Qualified intent</span>
                      <span className={`text-xs font-medium ${displayedIntent === 'High' ? 'text-emerald-400' : displayedIntent === 'Medium' ? 'text-amber-400' : 'text-gray-400'}`}>{displayedIntent}</span>
                    </div>
                  </div>
                  <div className="rounded-lg border border-blue-500/20 bg-blue-500/[0.06] p-3">
                    <div className="text-[10px] font-semibold tracking-wide text-blue-300 mb-2">RECOMMENDED NEXT ACTION</div>
                    <p className="text-xs leading-relaxed text-gray-200">{displayedRecommendation}</p>
                  </div>
                  <p className="text-[10px] leading-relaxed text-gray-600">Gemini provides the lead category and recommended action. The numeric score is a prototype heuristic, not a validated sales prediction.</p>
                </div>
                <div className="border-t border-white/10 pt-4">
                  <div className="text-xs text-gray-500 mb-2">CONVERSATION OWNER</div>
                  <Status status={selected.status}/>
                  <div className="mt-3">
                    {selected.status === 'Human Owned' ? (
                      <button onClick={resumeAI} className="w-full flex items-center justify-center gap-2 border border-blue-500/40 text-blue-400 hover:bg-blue-500/10 rounded-lg py-2.5 text-xs font-medium"><Play size={14}/> Resume AI handling</button>
                    ) : (
                      <button onClick={takeover} className="w-full flex items-center justify-center gap-2 bg-amber-500/10 border border-amber-500/30 text-amber-400 hover:bg-amber-500/20 rounded-lg py-2.5 text-xs font-medium"><Pause size={14}/> Take over conversation</button>
                    )}
                  </div>
                </div>
                <div className="border-t border-white/10 pt-4">
                  <div className="flex items-center gap-2 text-xs font-semibold mb-3"><ShieldCheck size={15} className="text-emerald-400"/> Recent activity</div>
                  <div className="space-y-3">
                    {activity.slice(0, 4).map((item, index) => (
                      <div key={index} className="flex gap-2 text-xs text-gray-400">
                        <span className="w-1.5 h-1.5 mt-1.5 rounded-full bg-blue-400 shrink-0"/>
                        {item}
                      </div>
                    ))}
                  </div>
                </div>
              </>}
            </aside>
          </div>
          <p className="text-center text-[11px] text-gray-600">Scale100x AI Agent Desk · Demonstration prototype · All lead data is fictional</p>
        </div>
      </main>
    </div>
  )
}

function Metric({ title, value, detail, icon }) {
  return (
    <div className="bg-[#111118] border border-white/10 rounded-xl p-4">
      <div className="flex justify-between items-center text-gray-400 text-xs">
        {title}
        <span className="text-blue-400">{icon}</span>
      </div>
      <div className="text-2xl font-semibold mt-3">{value}</div>
      <div className="text-xs text-gray-500 mt-1">{detail}</div>
    </div>
  )
}

function Avatar({ lead }) {
  return (
    <div style={{ background: lead.color }} className="w-9 h-9 rounded-full flex items-center justify-center text-xs font-semibold shrink-0">
      {lead.initials}
    </div>
  )
}

function Status({ status }) {
  const styles = {
    'AI Active': 'bg-emerald-500/10 text-emerald-400',
    'Needs Attention': 'bg-amber-500/10 text-amber-400',
    'Human Owned': 'bg-blue-500/10 text-blue-400'
  }

  return <span className={`inline-flex rounded-full px-2 py-1 text-[10px] font-medium ${styles[status] || 'bg-white/10 text-gray-400'}`}>{status}</span>
}

function Info({ icon, label, value }) {
  return (
    <div className="flex gap-3 items-start">
      <span className="text-gray-500 mt-0.5">{icon}</span>
      <div>
        <div className="text-[11px] text-gray-500">{label}</div>
        <div className="text-sm text-gray-200 mt-1">{value}</div>
      </div>
    </div>
  )
}

export default App
