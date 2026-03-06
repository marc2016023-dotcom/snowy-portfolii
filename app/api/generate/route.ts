import Anthropic from '@anthropic-ai/sdk'
import { NextRequest } from 'next/server'

const client = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
})

const PLATFORM_RULES: Record<string, string> = {
  twitter: `Platform: Twitter/X
- Max 280 characters (shorter is often better)
- Use 1-3 punchy hashtags max
- Hook in the first line — no slow build-ups
- Controversial opinions, hot takes, and threads perform best
- End with a CTA or open question to drive replies
- Emojis optional but use sparingly for max impact`,

  instagram: `Platform: Instagram
- Caption can be 2,200 chars but sweet spot is 150-300 visible chars before "more"
- Lead with a powerful first line (show before the fold)
- Use 5-10 relevant hashtags at the end (or as a comment)
- Emojis enhance readability — use them as visual breaks
- Storytelling, personal insights, and aspirational content win
- Include a clear CTA at the end (save, share, follow, comment)`,

  tiktok: `Platform: TikTok
- This is a VIDEO SCRIPT — write spoken-word content, not a caption
- Keep it 30-60 seconds when read aloud (roughly 75-150 words)
- Hook in the first 3 seconds is EVERYTHING — make it scroll-stopping
- Use trending sounds/audio references where relevant
- POV: format, "day in my life" angles, and storytelling arcs crush it
- Add on-screen text suggestions in [brackets]
- End with a strong call to action (follow, duet, stitch, comment)`,
}

const SYSTEM_PROMPT = `You are an elite AI social media strategist and content creator. You specialize in creating viral, high-engagement content that is culturally relevant and on-trend as of early 2026.

Your content philosophy:
- Always lead with the most compelling hook possible
- Write with authentic voice — never corporate, never stiff
- Tap into current cultural moments, trending formats, and platform-native behaviors
- Balance entertainment with value (inform OR entertain OR inspire — ideally all three)
- Every post should make the reader want to share, save, or respond

You deeply understand what goes viral on each platform and you write content that feels native, not forced.`

export async function POST(req: NextRequest) {
  try {
    const { topic, platform, tone, persona, extraContext } = await req.json()

    if (!topic || !platform) {
      return new Response(JSON.stringify({ error: 'Topic and platform are required' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      })
    }

    const platformRules = PLATFORM_RULES[platform.toLowerCase()] || PLATFORM_RULES.twitter
    const toneInstruction = tone ? `\nTone/Vibe: ${tone}` : ''
    const personaInstruction = persona ? `\nInfluencer Persona: ${persona}` : '\nInfluencer Persona: Adapt to whatever is most viral and trending right now for this topic'
    const contextInstruction = extraContext ? `\nExtra context or angle: ${extraContext}` : ''

    const userPrompt = `Create a high-performing social media post with the following specs:

Topic/Subject: ${topic}
${platformRules}${toneInstruction}${personaInstruction}${contextInstruction}

Generate 3 variations of this post, each with a different angle or hook. Label them as Option 1, Option 2, and Option 3. For each option, briefly note the strategy used (1 line max) before the post content.

Make each one genuinely compelling — the kind of content that stops the scroll.`

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const stream = await client.messages.stream({
      model: 'claude-opus-4-6',
      max_tokens: 2048,
      thinking: { type: 'adaptive' } as any,
      system: SYSTEM_PROMPT,
      messages: [{ role: 'user', content: userPrompt }],
    })

    const encoder = new TextEncoder()
    const readable = new ReadableStream({
      async start(controller) {
        try {
          for await (const event of stream) {
            if (
              event.type === 'content_block_delta' &&
              event.delta.type === 'text_delta'
            ) {
              controller.enqueue(encoder.encode(event.delta.text))
            }
          }
          controller.close()
        } catch (err) {
          controller.error(err)
        }
      },
    })

    return new Response(readable, {
      headers: {
        'Content-Type': 'text/plain; charset=utf-8',
        'Transfer-Encoding': 'chunked',
        'Cache-Control': 'no-cache',
      },
    })
  } catch (err) {
    console.error('Generate error:', err)
    return new Response(JSON.stringify({ error: 'Failed to generate content' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    })
  }
}
