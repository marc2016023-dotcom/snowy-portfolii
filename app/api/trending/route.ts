import Anthropic from '@anthropic-ai/sdk'
import { NextRequest } from 'next/server'

const client = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
})

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const platform = searchParams.get('platform') || 'all'

  try {
    const response = await client.messages.create({
      model: 'claude-opus-4-6',
      max_tokens: 512,
      messages: [
        {
          role: 'user',
          content: `You are a social media trend analyst. Based on what's trending in early 2026 on ${platform === 'all' ? 'Twitter/X, Instagram, and TikTok' : platform}, give me 8 hot topic ideas that would make great viral content right now.

Return ONLY a JSON array of objects with this exact format, nothing else:
[
  {"topic": "topic name", "category": "category", "heat": "🔥" | "🔥🔥" | "🔥🔥🔥"},
  ...
]

Categories: AI & Tech, Pop Culture, Business, Lifestyle, Controversy, Humor, Inspiration, Finance`
        }
      ]
    })

    const text = response.content[0].type === 'text' ? response.content[0].text : '[]'

    // Extract JSON from the response
    const jsonMatch = text.match(/\[[\s\S]*\]/)
    const topics = jsonMatch ? JSON.parse(jsonMatch[0]) : []

    return new Response(JSON.stringify({ topics }), {
      headers: { 'Content-Type': 'application/json' },
    })
  } catch (err) {
    console.error('Trending error:', err)
    // Return fallback topics if API fails
    return new Response(JSON.stringify({
      topics: [
        { topic: "AI replacing jobs — my honest take", category: "AI & Tech", heat: "🔥🔥🔥" },
        { topic: "Things I wish I knew at 22", category: "Inspiration", heat: "🔥🔥" },
        { topic: "Silent quitting vs. loud quitting", category: "Business", heat: "🔥🔥" },
        { topic: "The side hustle bubble is bursting", category: "Finance", heat: "🔥🔥🔥" },
        { topic: "Unpopular opinion: social media is making us dumber", category: "Controversy", heat: "🔥🔥🔥" },
        { topic: "Morning routines of millionaires", category: "Lifestyle", heat: "🔥" },
        { topic: "Why Gen Z is refusing corporate life", category: "Pop Culture", heat: "🔥🔥" },
        { topic: "I tried living on $50/day for a week", category: "Finance", heat: "🔥🔥" },
      ]
    }), {
      headers: { 'Content-Type': 'application/json' },
    })
  }
}
