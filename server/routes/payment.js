import express from 'express'
import Razorpay from 'razorpay'
import crypto from 'crypto'

const router = express.Router()

function getRazorpay() {
  const keyId = process.env.RAZORPAY_KEY_ID
  const keySecret = process.env.RAZORPAY_KEY_SECRET
  if (!keyId || !keySecret) return null
  return new Razorpay({ key_id: keyId, key_secret: keySecret })
}

// Ensure a monthly ₹49 plan exists; create once and cache in env-like memory
let cachedPlanId = process.env.RAZORPAY_PLAN_ID || null

async function getOrCreatePlan(razorpay) {
  if (cachedPlanId) return cachedPlanId
  const plan = await razorpay.plans.create({
    period: 'monthly',
    interval: 1,
    item: {
      name: 'StudyHub Premium',
      amount: 4900,
      currency: 'INR',
      description: 'Unlimited notes, AI features, PDF export',
    },
  })
  cachedPlanId = plan.id
  console.log(`Razorpay plan created: ${plan.id} — add RAZORPAY_PLAN_ID=${plan.id} to .env to skip re-creation`)
  return plan.id
}

// POST /api/payment/create-subscription
router.post('/create-subscription', async (req, res) => {
  const razorpay = getRazorpay()
  if (!razorpay) {
    return res.status(400).json({
      error: 'Payment gateway not configured. Add RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET to server/.env',
    })
  }

  try {
    const planId = await getOrCreatePlan(razorpay)
    const sub = await razorpay.subscriptions.create({
      plan_id: planId,
      customer_notify: 1,
      total_count: 120,  // 10 years — effectively indefinite
      quantity: 1,
      notes: {
        userId: req.body.userId || '',
        email: req.body.email || '',
        phone: req.body.phone || '',
      },
    })
    res.json({
      subscription_id: sub.id,
      key_id: process.env.RAZORPAY_KEY_ID,
    })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// POST /api/payment/verify-subscription
router.post('/verify-subscription', async (req, res) => {
  const { razorpay_payment_id, razorpay_subscription_id, razorpay_signature } = req.body
  const keySecret = process.env.RAZORPAY_KEY_SECRET
  if (!keySecret) return res.status(400).json({ error: 'Server keys not configured' })

  const expected = crypto
    .createHmac('sha256', keySecret)
    .update(`${razorpay_payment_id}|${razorpay_subscription_id}`)
    .digest('hex')

  if (expected !== razorpay_signature) {
    return res.status(400).json({ success: false, error: 'Invalid payment signature' })
  }

  const premiumUntil = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString()
  res.json({ success: true, premium_until: premiumUntil, subscription_id: razorpay_subscription_id })
})

// GET /api/payment/subscription/:id — check live subscription status (used for auto-renewal detection)
router.get('/subscription/:id', async (req, res) => {
  const razorpay = getRazorpay()
  if (!razorpay) return res.status(400).json({ error: 'Gateway not configured' })
  try {
    const sub = await razorpay.subscriptions.fetch(req.params.id)
    res.json({ status: sub.status, current_end: sub.current_end, charge_at: sub.charge_at })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// POST /api/payment/webhook — Razorpay subscription lifecycle events
// Set webhook URL in Razorpay dashboard: https://yourdomain.com/api/payment/webhook
// Set RAZORPAY_WEBHOOK_SECRET in .env
router.post('/webhook', express.raw({ type: 'application/json' }), (req, res) => {
  const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET
  if (!webhookSecret) return res.status(400).json({ error: 'Webhook secret not configured' })

  const signature = req.headers['x-razorpay-signature']
  const body = req.body.toString()
  const expected = crypto.createHmac('sha256', webhookSecret).update(body).digest('hex')

  if (expected !== signature) return res.status(400).json({ error: 'Invalid webhook signature' })

  const event = JSON.parse(body)
  const { event: eventType, payload } = event

  // Log for debugging; in production persist to DB
  console.log(`[Webhook] ${eventType}`, payload?.subscription?.entity?.id || '')

  switch (eventType) {
    case 'subscription.charged':
      console.log(`[Webhook] Subscription renewed: ${payload.subscription.entity.id}`)
      break
    case 'subscription.halted':
      console.log(`[Webhook] Subscription halted (payment failed): ${payload.subscription.entity.id}`)
      break
    case 'subscription.cancelled':
      console.log(`[Webhook] Subscription cancelled: ${payload.subscription.entity.id}`)
      break
    case 'subscription.completed':
      console.log(`[Webhook] Subscription completed all cycles: ${payload.subscription.entity.id}`)
      break
  }

  res.json({ received: true })
})

export default router
