'use client'

import { useState, useEffect, useRef, useCallback } from 'react'

// ─── Types ────────────────────────────────────────────────────────────────────

type Platform = 'twitter' | 'instagram' | 'tiktok'

interface TrendingTopic {
  topic: string
  category: string
  heat: string
}

interface SavedPost {
  id: string
  platform: Platform
  topic: string
  content: string
  timestamp: number
}

// ─── Platform config ──────────────────────────────────────────────────────────

const PLATFORMS: { id: Platform; label: string; icon: string; color: string; limit?: string }[] = [
  { id: 'twitter', label: 'Twitter / X', icon: '𝕏', color: 'platform-twitter', limit: '280 chars' },
  { id: 'instagram', label: 'Instagram', icon: '📸', color: 'platform-instagram', limit: 'Caption + #tags' },
  { id: 'tiktok', label: 'TikTok', icon: '🎵', color: 'platform-tiktok', limit: 'Video script' },
]

const TONES = [
  { label: 'Trending / Viral', value: 'trending and viral, tapping into current cultural moments' },
  { label: 'Hot Take', value: 'controversial hot take that will spark debate' },
  { label: 'Storytelling', value: 'personal storytelling, vulnerable and relatable' },
  { label: 'Educational', value: 'educational and informative but entertaining' },
  { label: 'Humor', value: 'funny and witty, self-aware humor' },
  { label: 'Motivational', value: 'motivational and inspiring without being cringe' },
  { label: 'Raw & Unfiltered', value: 'raw, unfiltered, brutally honest' },
]

const PERSONAS = [
  { label: 'Auto (trend-matching)', value: '' },
  { label: 'Gen Z Creator', value: 'Gen Z content creator who is authentic, uses current slang naturally, and keeps it real' },
  { label: 'Tech Bro / Girl', value: 'Silicon Valley tech personality who loves AI, startups, and disruption' },
  { label: 'Entrepreneur', value: 'self-made entrepreneur sharing real business lessons without fluff' },
  { label: 'Lifestyle Influencer', value: 'aesthetic lifestyle influencer focused on wellness, travel, and personal growth' },
  { label: 'Finance Creator', value: 'personal finance educator making money topics accessible and exciting' },
]

// ─── Components ───────────────────────────────────────────────────────────────

function PlatformCard({
  platform,
  isActive,
  onClick,
}: {
  platform: (typeof PLATFORMS)[number]
  isActive: boolean
  onClick: () => void
}) {
  return (
    <button
      onClick={onClick}
      className={`
        relative flex items-center gap-3 px-5 py-3.5 rounded-xl border transition-all duration-200 font-medium text-sm
        ${isActive
          ? `${platform.color} active text-white`
          : 'border-white/10 bg-white/[0.03] text-white/60 hover:border-white/20 hover:text-white/80 hover:bg-white/[0.05]'
        }
      `}
    >
      <span className="text-xl">{platform.icon}</span>
      <div className="text-left">
        <div className="font-semibold">{platform.label}</div>
        <div className={`text-xs mt-0.5 ${isActive ? 'text-white/80' : 'text-white/40'}`}>{platform.limit}</div>
      </div>
    </button>
  )
}

function TrendingCard({
  topic,
  onSelect,
}: {
  topic: TrendingTopic
  onSelect: (t: string) => void
}) {
  return (
    <button
      onClick={() => onSelect(topic.topic)}
      className="group flex items-start gap-2.5 p-3 rounded-lg border border-white/5 bg-white/[0.02] hover:bg-white/[0.05] hover:border-white/10 transition-all text-left w-full"
    >
      <span className="text-base mt-0.5">{topic.heat}</span>
      <div>
        <div className="text-sm text-white/80 group-hover:text-white transition-colors font-medium leading-snug">
          {topic.topic}
        </div>
        <div className="text-xs text-white/30 mt-0.5">{topic.category}</div>
      </div>
    </button>
  )
}

function PostOutput({
  content,
  isStreaming,
  platform,
  topic,
  onSave,
}: {
  content: string
  isStreaming: boolean
  platform: Platform
  topic: string
  onSave: (content: string) => void
}) {
  const [copied, setCopied] = useState(false)

  const copyAll = async () => {
    await navigator.clipboard.writeText(content)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  if (!content) return null

  return (
    <div className="fade-in glass rounded-2xl overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between px-5 py-3.5 border-b border-white/5">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          <span className="text-sm text-white/50 font-medium">
            {isStreaming ? 'Generating...' : 'Ready to post'}
          </span>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => onSave(content)}
            disabled={isStreaming}
            className="text-xs px-3 py-1.5 rounded-lg border border-white/10 text-white/50 hover:text-white hover:border-white/20 transition-all disabled:opacity-30"
          >
            Save
          </button>
          <button
            onClick={copyAll}
            disabled={isStreaming}
            className="text-xs px-3 py-1.5 rounded-lg border border-white/10 text-white/50 hover:text-white hover:border-white/20 transition-all disabled:opacity-30"
          >
            {copied ? '✓ Copied!' : 'Copy all'}
          </button>
        </div>
      </div>

      {/* Content */}
      <div className={`p-5 text-sm text-white/80 leading-relaxed whitespace-pre-wrap font-mono ${isStreaming ? 'typing-cursor' : ''}`}>
        {content}
      </div>
    </div>
  )
}

function SavedPostCard({
  post,
  onDelete,
}: {
  post: SavedPost
  onDelete: (id: string) => void
}) {
  const [copied, setCopied] = useState(false)
  const platformConfig = PLATFORMS.find((p) => p.id === post.platform)

  const copy = async () => {
    await navigator.clipboard.writeText(post.content)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className="glass rounded-xl p-4 fade-in">
      <div className="flex items-start justify-between gap-3 mb-3">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-base">{platformConfig?.icon}</span>
            <span className="text-xs font-semibold text-white/40 uppercase tracking-wider">
              {platformConfig?.label}
            </span>
          </div>
          <p className="text-sm text-white/70 mt-1 font-medium">{post.topic}</p>
        </div>
        <div className="flex gap-1.5 shrink-0">
          <button
            onClick={copy}
            className="text-xs px-2.5 py-1 rounded-lg border border-white/10 text-white/40 hover:text-white hover:border-white/20 transition-all"
          >
            {copied ? '✓' : 'Copy'}
          </button>
          <button
            onClick={() => onDelete(post.id)}
            className="text-xs px-2.5 py-1 rounded-lg border border-white/10 text-white/30 hover:text-red-400 hover:border-red-400/30 transition-all"
          >
            Del
          </button>
        </div>
      </div>
      <p className="text-xs text-white/40 leading-relaxed line-clamp-3 font-mono">
        {post.content}
      </p>
      <p className="text-xs text-white/20 mt-2">
        {new Date(post.timestamp).toLocaleDateString('en-US', {
          month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
        })}
      </p>
    </div>
  )
}

// ─── Main page ────────────────────────────────────────────────────────────────

export default function Home() {
  const [platform, setPlatform] = useState<Platform>('twitter')
  const [topic, setTopic] = useState('')
  const [tone, setTone] = useState(TONES[0].value)
  const [persona, setPersona] = useState('')
  const [extraContext, setExtraContext] = useState('')
  const [output, setOutput] = useState('')
  const [isStreaming, setIsStreaming] = useState(false)
  const [error, setError] = useState('')
  const [trending, setTrending] = useState<TrendingTopic[]>([])
  const [loadingTrending, setLoadingTrending] = useState(false)
  const [savedPosts, setSavedPosts] = useState<SavedPost[]>([])
  const [showHistory, setShowHistory] = useState(false)
  const [charCount, setCharCount] = useState(0)

  const abortRef = useRef<AbortController | null>(null)
  const outputRef = useRef<HTMLDivElement>(null)

  // Load saved posts from localStorage
  useEffect(() => {
    try {
      const saved = localStorage.getItem('influencer_posts')
      if (saved) setSavedPosts(JSON.parse(saved))
    } catch {}
  }, [])

  // Fetch trending topics
  const fetchTrending = useCallback(async () => {
    setLoadingTrending(true)
    try {
      const res = await fetch(`/api/trending?platform=${platform}`)
      const data = await res.json()
      setTrending(data.topics || [])
    } catch {
      setTrending([])
    } finally {
      setLoadingTrending(false)
    }
  }, [platform])

  useEffect(() => {
    fetchTrending()
  }, [fetchTrending])

  // Count chars in output
  useEffect(() => {
    setCharCount(output.length)
  }, [output])

  // Auto-scroll output
  useEffect(() => {
    if (isStreaming && outputRef.current) {
      outputRef.current.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
    }
  }, [output, isStreaming])

  const generate = async () => {
    if (!topic.trim()) {
      setError('Please enter a topic or pick a trending one.')
      return
    }
    if (isStreaming) {
      abortRef.current?.abort()
      setIsStreaming(false)
      return
    }

    setError('')
    setOutput('')
    setIsStreaming(true)

    abortRef.current = new AbortController()

    try {
      const res = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topic: topic.trim(), platform, tone, persona, extraContext }),
        signal: abortRef.current.signal,
      })

      if (!res.ok) {
        const err = await res.json()
        throw new Error(err.error || 'Generation failed')
      }

      const reader = res.body?.getReader()
      if (!reader) throw new Error('No response body')

      const decoder = new TextDecoder()
      let accumulated = ''

      while (true) {
        const { done, value } = await reader.read()
        if (done) break
        accumulated += decoder.decode(value, { stream: true })
        setOutput(accumulated)
      }
    } catch (err: unknown) {
      if (err instanceof Error && err.name !== 'AbortError') {
        setError(err.message || 'Something went wrong. Check your ANTHROPIC_API_KEY.')
      }
    } finally {
      setIsStreaming(false)
    }
  }

  const savePost = (content: string) => {
    const post: SavedPost = {
      id: Date.now().toString(),
      platform,
      topic,
      content,
      timestamp: Date.now(),
    }
    const updated = [post, ...savedPosts].slice(0, 50)
    setSavedPosts(updated)
    try { localStorage.setItem('influencer_posts', JSON.stringify(updated)) } catch {}
  }

  const deletePost = (id: string) => {
    const updated = savedPosts.filter((p) => p.id !== id)
    setSavedPosts(updated)
    try { localStorage.setItem('influencer_posts', JSON.stringify(updated)) } catch {}
  }

  return (
    <div className="min-h-screen flex flex-col">
      {/* ── Header ── */}
      <header className="border-b border-white/5 px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg btn-generate flex items-center justify-center text-sm font-bold">
              AI
            </div>
            <div>
              <h1 className="text-base font-bold tracking-tight gradient-text">
                AI Influencer Studio
              </h1>
              <p className="text-xs text-white/30">Powered by Claude Opus</p>
            </div>
          </div>
          <button
            onClick={() => setShowHistory(!showHistory)}
            className="flex items-center gap-2 text-sm text-white/40 hover:text-white/70 transition-colors"
          >
            <span>History</span>
            {savedPosts.length > 0 && (
              <span className="px-1.5 py-0.5 rounded-full bg-white/10 text-xs font-bold">
                {savedPosts.length}
              </span>
            )}
          </button>
        </div>
      </header>

      <div className="flex-1 max-w-7xl mx-auto w-full px-4 md:px-6 py-8 grid grid-cols-1 lg:grid-cols-[1fr_380px] gap-6">

        {/* ── Left: Studio ── */}
        <div className="space-y-6">

          {/* Platform selector */}
          <div>
            <label className="block text-xs font-semibold text-white/40 uppercase tracking-widest mb-3">
              Platform
            </label>
            <div className="flex flex-wrap gap-3">
              {PLATFORMS.map((p) => (
                <PlatformCard
                  key={p.id}
                  platform={p}
                  isActive={platform === p.id}
                  onClick={() => setPlatform(p.id)}
                />
              ))}
            </div>
          </div>

          {/* Topic input */}
          <div>
            <label className="block text-xs font-semibold text-white/40 uppercase tracking-widest mb-3">
              Topic / Subject
            </label>
            <div className="relative">
              <textarea
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder="e.g. 'AI tools are making developers lazy' or 'morning routine that changed my life'..."
                rows={3}
                className="w-full bg-white/[0.03] border border-white/10 rounded-xl px-4 py-3 text-sm text-white placeholder:text-white/20 resize-none focus:outline-none focus:border-purple-500/50 focus:bg-white/[0.05] transition-all"
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) generate()
                }}
              />
              <div className="absolute bottom-3 right-3 text-xs text-white/20">
                ⌘↵ to generate
              </div>
            </div>
          </div>

          {/* Tone + Persona row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-white/40 uppercase tracking-widest mb-3">
                Tone / Vibe
              </label>
              <select
                value={tone}
                onChange={(e) => setTone(e.target.value)}
                className="w-full bg-white/[0.03] border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-purple-500/50 transition-all appearance-none cursor-pointer"
              >
                {TONES.map((t) => (
                  <option key={t.value} value={t.value} className="bg-[#1a1a2e]">
                    {t.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-white/40 uppercase tracking-widest mb-3">
                Persona
              </label>
              <select
                value={persona}
                onChange={(e) => setPersona(e.target.value)}
                className="w-full bg-white/[0.03] border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-purple-500/50 transition-all appearance-none cursor-pointer"
              >
                {PERSONAS.map((p) => (
                  <option key={p.value} value={p.value} className="bg-[#1a1a2e]">
                    {p.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Extra context (collapsible) */}
          <details className="group">
            <summary className="cursor-pointer text-xs font-semibold text-white/30 uppercase tracking-widest hover:text-white/50 transition-colors list-none flex items-center gap-2">
              <span className="group-open:rotate-90 transition-transform inline-block">▶</span>
              Extra context / angle (optional)
            </summary>
            <div className="mt-3">
              <textarea
                value={extraContext}
                onChange={(e) => setExtraContext(e.target.value)}
                placeholder="Add specific angles, stats, personal experiences, or anything that should be weaved in..."
                rows={2}
                className="w-full bg-white/[0.03] border border-white/10 rounded-xl px-4 py-3 text-sm text-white placeholder:text-white/20 resize-none focus:outline-none focus:border-purple-500/50 transition-all"
              />
            </div>
          </details>

          {/* Error */}
          {error && (
            <div className="flex items-start gap-2 p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-sm fade-in">
              <span>⚠</span> {error}
            </div>
          )}

          {/* Generate button */}
          <button
            onClick={generate}
            className="btn-generate w-full py-4 rounded-xl text-white font-bold text-sm tracking-wide"
          >
            {isStreaming ? (
              <span className="flex items-center justify-center gap-3">
                <span className="inline-block w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                Generating... (click to stop)
              </span>
            ) : (
              '⚡ Generate Viral Posts'
            )}
          </button>

          {/* Output */}
          <div ref={outputRef}>
            <PostOutput
              content={output}
              isStreaming={isStreaming}
              platform={platform}
              topic={topic}
              onSave={savePost}
            />
          </div>
        </div>

        {/* ── Right: Sidebar ── */}
        <div className="space-y-6">

          {/* History panel */}
          {showHistory && savedPosts.length > 0 && (
            <div className="fade-in">
              <div className="flex items-center justify-between mb-3">
                <label className="text-xs font-semibold text-white/40 uppercase tracking-widest">
                  Saved Posts ({savedPosts.length})
                </label>
                <button
                  onClick={() => {
                    setSavedPosts([])
                    try { localStorage.removeItem('influencer_posts') } catch {}
                  }}
                  className="text-xs text-white/20 hover:text-red-400 transition-colors"
                >
                  Clear all
                </button>
              </div>
              <div className="space-y-3 max-h-[400px] overflow-y-auto pr-1">
                {savedPosts.map((post) => (
                  <SavedPostCard key={post.id} post={post} onDelete={deletePost} />
                ))}
              </div>
            </div>
          )}

          {/* Trending topics */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <label className="text-xs font-semibold text-white/40 uppercase tracking-widest">
                Trending Right Now
              </label>
              <button
                onClick={fetchTrending}
                disabled={loadingTrending}
                className="text-xs text-white/30 hover:text-purple-400 transition-colors disabled:opacity-50"
              >
                {loadingTrending ? (
                  <span className="flex items-center gap-1">
                    <span className="inline-block w-3 h-3 border border-white/20 border-t-purple-400 rounded-full animate-spin" />
                    Loading
                  </span>
                ) : '↻ Refresh'}
              </button>
            </div>

            <div className="space-y-2">
              {loadingTrending ? (
                Array.from({ length: 6 }).map((_, i) => (
                  <div key={i} className="h-14 rounded-lg shimmer" />
                ))
              ) : trending.length > 0 ? (
                trending.map((t, i) => (
                  <TrendingCard
                    key={i}
                    topic={t}
                    onSelect={(topic) => setTopic(topic)}
                  />
                ))
              ) : (
                <p className="text-xs text-white/20 py-4 text-center">
                  No trending topics loaded. Check your API key.
                </p>
              )}
            </div>
          </div>

          {/* Tips */}
          <div className="glass rounded-xl p-4">
            <h3 className="text-xs font-semibold text-white/40 uppercase tracking-widest mb-3">
              Pro Tips
            </h3>
            <ul className="space-y-2">
              {[
                { icon: '⚡', tip: 'Be specific — "AI replacing designers" beats "AI and jobs"' },
                { icon: '🎯', tip: 'Add a personal angle in Extra Context for authentic posts' },
                { icon: '🔥', tip: 'Hot Take tone gets the most engagement on Twitter/X' },
                { icon: '🎬', tip: 'TikTok outputs are video scripts — read them out loud' },
              ].map(({ icon, tip }) => (
                <li key={tip} className="flex items-start gap-2 text-xs text-white/40 leading-relaxed">
                  <span className="mt-0.5">{icon}</span>
                  <span>{tip}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* API key reminder */}
          <div className="glass rounded-xl p-4 border border-yellow-500/10">
            <p className="text-xs text-yellow-400/60 leading-relaxed">
              <span className="font-semibold">Setup:</span> Set{' '}
              <code className="bg-white/5 px-1 py-0.5 rounded font-mono text-yellow-300/60">
                ANTHROPIC_API_KEY
              </code>{' '}
              in your <code className="bg-white/5 px-1 py-0.5 rounded font-mono text-yellow-300/60">.env.local</code> file to enable generation.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
