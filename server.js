
import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import { GoogleGenAI } from '@google/genai'

const app = express()
const PORT = process.env.PORT || 3001

if (!process.env.GEMINI_API_KEY) {
  console.error('Missing GEMINI_API_KEY. Check your .env file.')
  process.exit(1)
}

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY
})

const GEMINI_MODEL = 'gemini-3.6-flash'
const RETRY_DELAYS = [2000, 5000]
const REQUEST_TIMEOUT = 120000

app.use(cors({
  origin: [
    'http://localhost:5173',
    'https://scale100x-agent-desk.vercel.app'
  ]
}))

app.use(express.json({ limit: '1mb' }))

// Backend health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'Backend is running' })
})

// Wait before retrying
function wait(ms) {
  return new Promise(resolve => setTimeout(resolve, ms))
}

// Identify temporary Gemini errors
function isTemporaryGeminiError(error) {
  const message = String(error?.message || error)

  return /408|429|500|502|503|504|UNAVAILABLE|DEADLINE_EXCEEDED|RESOURCE_EXHAUSTED|high demand|overloaded/i.test(message)
}

// Gemini request with retries and timeout
async function generateWithRetry(contents, config = {}) {
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      console.log(`🤖 Gemini attempt ${attempt + 1}/3`)

      let timeoutId

      try {
        const timeout = new Promise((_, reject) => {
          timeoutId = setTimeout(() => {
            reject(new Error('Gemini request timed out after 120 seconds.'))
          }, REQUEST_TIMEOUT)
        })

        const result = await Promise.race([
          ai.models.generateContent({
            model: GEMINI_MODEL,
            contents,
            config: {
              ...config,
              thinkingConfig: {
                thinkingLevel: 'LOW'
              },
              maxOutputTokens: 800,
              httpOptions: {
                timeout: REQUEST_TIMEOUT
              }
            }
          }),
          timeout
        ])

        return result

      } finally {
        clearTimeout(timeoutId)
      }

    } catch (error) {
      console.error(`Gemini attempt ${attempt + 1} failed:`, error.message)

      if (!isTemporaryGeminiError(error) || attempt === 2) {
        throw error
      }

      const delay = RETRY_DELAYS[attempt]

      console.log(
        `⚠️ Retrying Gemini in ${delay / 1000} seconds...`
      )

      await wait(delay)
    }
  }

  throw new Error('Gemini failed after three attempts.')
}

// Parse Gemini JSON response
function extractJson(text) {
  if (!text || typeof text !== 'string') {
    throw new Error('Gemini returned an empty response.')
  }

  const cleaned = text
    .trim()
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/, '')

  return JSON.parse(cleaned)
}

// Main AI chat endpoint
app.post('/api/chat', async (req, res) => {
  console.log('📩 New chat request received')

  try {
    const { message, lead, conversation } = req.body || {}

    if (!message || typeof message !== 'string' || !message.trim()) {
      return res.status(400).json({
        error: 'A valid message is required.'
      })
    }

    const safeLead =
      lead && typeof lead === 'object' ? lead : {}

    const safeConversation =
      Array.isArray(conversation)
        ? conversation.slice(-20)
        : []

    const prompt = `
You are the AI sales assistant and lead-intelligence analyst for Scale100x.ai, a franchise discovery and qualification service in India.

YOUR TWO RESPONSIBILITIES:

1. Generate a natural, concise WhatsApp reply to the customer.
2. Assess the lead using contextual understanding of the complete conversation.

LEAD PROFILE:
${JSON.stringify(safeLead)}

RECENT CONVERSATION:
${JSON.stringify(safeConversation)}

LATEST CUSTOMER MESSAGE:
${message}

LEAD CATEGORIES:

HOT:
Strong buying intent, credible investment readiness and a clear next step. A large budget alone does not make someone Hot.

WARM:
Genuine interest, but important decisions or information remain unresolved.

COLD:
Early exploration, low engagement, distant timeline or no clear current plan.

UNQUALIFIED:
An explicit mismatch with the franchise service or requirements. Missing information alone is not enough.

HUMAN REVIEW:
Complaints, sensitive situations, explicit requests for a human, or decisions beyond AI authority.

ASSESSMENT RULES:

- Understand meaning, context and progression across messages.
- Do not classify by keyword counting or keyword presence alone.
- Assess investment readiness, business intent, timeline, location, experience, engagement and business fit.
- Distinguish facts from assumptions.
- Never invent customer details.
- Preserve known information unless the customer corrects it.
- Use null for unknown extracted fields.
- Confidence must be an integer between 0 and 100.
- Recommend one practical next action.
- If the customer requests a human, choose Human Review.
- Never promise returns, approvals or guaranteed outcomes.
- Never invent franchise brands, fees or investment figures.
- Ask no more than ONE relevant follow-up question.
- Never reveal internal lead scores or assessments to the customer.

IMPORTANT:
If a customer says they want to start a salon in Indore with ₹40 lakh, extract:
- Business: Salon / Beauty and Wellness
- Location: Indore
- Budget: ₹40 lakh

Do not retain an old business category such as QSR if the customer has clearly expressed a different interest.

RETURN ONLY VALID JSON:

{
  "reply": "Customer-facing WhatsApp reply",
  "leadIntelligence": {
    "category": "Hot | Warm | Cold | Unqualified | Human Review",
    "confidence": 0,
    "reasoning": "Explanation based on actual customer statements",
    "investmentReadiness": "Ready | Exploring | Unknown",
    "timeline": "Stated timeline or Unknown",
    "businessExperience": "Stated experience or Unknown",
    "extractedFields": {
      "business": null,
      "location": null,
      "budget": null,
      "timeline": null,
      "experience": null
    },
    "missingInformation": [],
    "recommendedNextAction": "One practical next step",
    "requiresHuman": false
  }
}
`

    console.log('🤖 Sending conversation and lead context to Gemini...')

    const response = await generateWithRetry(prompt, {
      responseMimeType: 'application/json'
    })

    const result = extractJson(response.text)

    if (
      !result.reply ||
      typeof result.reply !== 'string' ||
      !result.leadIntelligence
    ) {
      throw new Error('Gemini returned an incomplete response.')
    }

    const allowedCategories = [
      'Hot',
      'Warm',
      'Cold',
      'Unqualified',
      'Human Review'
    ]

    if (!allowedCategories.includes(result.leadIntelligence.category)) {
      throw new Error('Gemini returned an invalid lead category.')
    }

    console.log(
      `✅ Gemini response received. Category: ${result.leadIntelligence.category}`
    )
    console.log(
  '📊 EXTRACTED LEAD DETAILS:',
  JSON.stringify(result.leadIntelligence.extractedFields, null, 2)
)

    return res.json({
      reply: result.reply,
      leadIntelligence: result.leadIntelligence
    })

  } catch (error) {
    console.error('❌ Gemini API error:', error?.message || error)

    const message = String(error?.message || error)

    const status =
      /408|429|500|502|503|504|UNAVAILABLE|DEADLINE_EXCEEDED|RESOURCE_EXHAUSTED/i.test(message)
        ? 503
        : 500

    return res.status(status).json({
      error: 'Unable to generate an AI response right now. Please try again.',
      code: status === 503
        ? 'GEMINI_TEMPORARILY_UNAVAILABLE'
        : 'GEMINI_REQUEST_FAILED'
    })
  }
})

// Start backend
app.listen(PORT, () => {
  console.log(`Scale100x AI backend running at http://localhost:${PORT}`)
  console.log(`Gemini model configured: ${GEMINI_MODEL}`)
})
