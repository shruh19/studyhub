import { useState } from 'react'
import { X, Check, Sparkles, Phone, Mail, User, ArrowRight, RefreshCw } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'

const FREE_FEATURES = [
  '10,000 total words',
  '5 shares (chapters + notes)',
  'Basic rich-text formatting',
  'Study Library & Bookmarks',
  'Study Planner',
  'Daily News headlines',
]

const PREMIUM_FEATURES = [
  'Unlimited words & notes',
  'Unlimited sharing',
  'All formatting tools',
  'PDF export',
  'AI Study Assistant',
  'Auto-renews monthly',
  'Cancel anytime',
]

function loadRazorpay() {
  return new Promise(resolve => {
    if (window.Razorpay) { resolve(true); return }
    const s = document.createElement('script')
    s.src = 'https://checkout.razorpay.com/v1/checkout.js'
    s.onload = () => resolve(true)
    s.onerror = () => resolve(false)
    document.body.appendChild(s)
  })
}

export default function PricingModal({ onClose, wordsUsed = 0 }) {
  const { user, activatePremium, updateUser, isPremium } = useAuth()
  const [step, setStep] = useState('plan') // 'plan' | 'details' | 'processing'
  const [form, setForm] = useState({ name: user?.name || '', email: '', phone: '' })
  const [errors, setErrors] = useState({})
  const [payError, setPayError] = useState('')
  const FREE_WORD_LIMIT = 10000

  const validate = () => {
    const e = {}
    if (!form.name.trim()) e.name = 'Required'
    if (!form.email.trim() || !form.email.includes('@')) e.email = 'Valid email required'
    if (!/^\d{10}$/.test(form.phone.replace(/\s/g, ''))) e.phone = '10-digit mobile number required'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const handlePay = async () => {
    if (!validate()) return
    setStep('processing')
    setPayError('')

    try {
      // 1. Save email + phone to user profile
      updateUser({ email: form.email.trim().toLowerCase(), phone: form.phone.trim() })

      // 2. Create Razorpay subscription
      const res = await fetch('/api/payment/create-subscription', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: user.id, name: form.name, email: form.email, phone: form.phone }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Could not create subscription')

      // 3. Load Razorpay
      const loaded = await loadRazorpay()
      if (!loaded) throw new Error('Razorpay failed to load. Check your connection.')

      // 4. Open checkout
      new window.Razorpay({
        key: data.key_id,
        subscription_id: data.subscription_id,
        name: 'StudyHubKAS',
        description: 'Premium — Monthly Subscription',
        image: '',
        prefill: { name: form.name, email: form.email, contact: form.phone },
        theme: { color: '#6366f1' },
        handler: async (response) => {
          // 5. Verify on server
          const verifyRes = await fetch('/api/payment/verify-subscription', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_subscription_id: response.razorpay_subscription_id,
              razorpay_signature: response.razorpay_signature,
              userId: user.id,
            }),
          })
          const verifyData = await verifyRes.json()
          if (verifyData.success) {
            activatePremium(verifyData.premium_until, verifyData.subscription_id)
            onClose()
          } else {
            setPayError('Payment verification failed. Please contact support.')
            setStep('details')
          }
        },
        modal: {
          ondismiss: () => setStep('details'),
        },
      }).open()

    } catch (err) {
      setPayError(err.message)
      setStep('details')
    }
  }

  return (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.65)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '1rem' }}>
      <div style={{ background: 'white', borderRadius: '20px', width: '100%', maxWidth: '500px', overflow: 'hidden', boxShadow: '0 25px 80px rgba(0,0,0,0.3)' }}>

        {/* Header */}
        <div style={{ background: 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)', padding: '1.5rem', color: 'white', position: 'relative' }}>
          <button onClick={onClose} style={{ position: 'absolute', top: '1rem', right: '1rem', background: 'rgba(255,255,255,0.2)', border: 'none', borderRadius: '50%', width: '30px', height: '30px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white' }}>
            <X size={15} />
          </button>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.4rem' }}>
            <Sparkles size={18} />
            <span style={{ fontWeight: 700, fontSize: '1.1rem' }}>Upgrade to Premium</span>
          </div>
          {!isPremium && (
            <p style={{ opacity: 0.9, fontSize: '0.85rem' }}>
              {wordsUsed >= FREE_WORD_LIMIT
                ? `You've written ${FREE_WORD_LIMIT.toLocaleString()}+ words — time to go unlimited!`
                : `${(FREE_WORD_LIMIT - wordsUsed).toLocaleString()} free words remaining`}
            </p>
          )}
          {/* Step indicator */}
          <div style={{ display: 'flex', gap: '0.4rem', marginTop: '0.75rem' }}>
            {['plan', 'details'].map((s, i) => (
              <div key={s} style={{ height: '3px', flex: 1, borderRadius: '999px', background: step === 'plan' && i === 0 ? 'white' : step === 'details' || step === 'processing' ? 'white' : 'rgba(255,255,255,0.3)' }} />
            ))}
          </div>
        </div>

        {/* Step 1: Plan comparison */}
        {step === 'plan' && (
          <>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1px', background: '#e2e8f0' }}>
              <div style={{ background: 'white', padding: '1.25rem' }}>
                <p style={{ fontSize: '0.7rem', fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '0.5rem' }}>Free</p>
                <p style={{ fontSize: '1.4rem', fontWeight: 800, color: '#1e293b', marginBottom: '1rem' }}>₹0</p>
                {FREE_FEATURES.map((f, i) => (
                  <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.4rem' }}>
                    <Check size={13} color="#94a3b8" />
                    <span style={{ fontSize: '0.8rem', color: '#64748b' }}>{f}</span>
                  </div>
                ))}
              </div>
              <div style={{ background: '#faf5ff', padding: '1.25rem', border: '2px solid #8b5cf6' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', marginBottom: '0.5rem' }}>
                  <p style={{ fontSize: '0.7rem', fontWeight: 700, color: '#7c3aed', textTransform: 'uppercase', letterSpacing: '0.06em' }}>Premium</p>
                  <span style={{ background: '#7c3aed', color: 'white', fontSize: '0.6rem', fontWeight: 700, padding: '1px 6px', borderRadius: '999px' }}>POPULAR</span>
                </div>
                <div style={{ marginBottom: '1rem' }}>
                  <span style={{ fontSize: '1.4rem', fontWeight: 800, color: '#1e293b' }}>₹49</span>
                  <span style={{ fontSize: '0.8rem', color: '#64748b' }}>/month</span>
                </div>
                {PREMIUM_FEATURES.map((f, i) => (
                  <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.4rem' }}>
                    <Check size={13} color="#7c3aed" />
                    <span style={{ fontSize: '0.8rem', color: '#374151', fontWeight: 500 }}>{f}</span>
                  </div>
                ))}
              </div>
            </div>
            <div style={{ padding: '1.25rem' }}>
              <button
                onClick={() => setStep('details')}
                style={{ width: '100%', padding: '0.85rem', background: 'linear-gradient(135deg, #6366f1, #8b5cf6)', color: 'white', border: 'none', borderRadius: '12px', fontWeight: 700, fontSize: '1rem', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}
              >
                Get Premium for ₹49/month <ArrowRight size={18} />
              </button>
              <p style={{ textAlign: 'center', fontSize: '0.72rem', color: '#94a3b8', marginTop: '0.6rem' }}>
                Auto-renews monthly · Cancel anytime · Secure via Razorpay
              </p>
            </div>
          </>
        )}

        {/* Step 2: Collect phone + email */}
        {(step === 'details' || step === 'processing') && (
          <div style={{ padding: '1.5rem' }}>
            <h3 style={{ fontWeight: 700, color: '#1e293b', marginBottom: '0.3rem' }}>Complete your profile</h3>
            <p style={{ fontSize: '0.85rem', color: '#64748b', marginBottom: '1.25rem' }}>
              We need your contact details for subscription and renewal notifications.
            </p>

            {[
              { key: 'name', label: 'Full Name', icon: User, placeholder: 'Your name', type: 'text' },
              { key: 'email', label: 'Email Address', icon: Mail, placeholder: 'you@example.com', type: 'email' },
              { key: 'phone', label: 'Mobile Number', icon: Phone, placeholder: '10-digit number', type: 'tel' },
            ].map(({ key, label, icon: Icon, placeholder, type }) => (
              <div key={key} style={{ marginBottom: '1rem' }}>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: '#475569', marginBottom: '0.3rem' }}>{label}</label>
                <div style={{ position: 'relative' }}>
                  <Icon size={15} style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
                  <input
                    type={type}
                    value={form[key]}
                    onChange={e => { setForm(f => ({ ...f, [key]: e.target.value })); setErrors(er => ({ ...er, [key]: '' })) }}
                    placeholder={placeholder}
                    disabled={step === 'processing'}
                    style={{ width: '100%', paddingLeft: '2.3rem', paddingRight: '1rem', paddingTop: '0.65rem', paddingBottom: '0.65rem', border: `1.5px solid ${errors[key] ? '#fca5a5' : '#e2e8f0'}`, borderRadius: '8px', fontSize: '0.9rem', outline: 'none', boxSizing: 'border-box', background: step === 'processing' ? '#f8fafc' : 'white' }}
                    onFocus={e => e.target.style.borderColor = '#6366f1'}
                    onBlur={e => e.target.style.borderColor = errors[key] ? '#fca5a5' : '#e2e8f0'}
                  />
                </div>
                {errors[key] && <p style={{ color: '#dc2626', fontSize: '0.75rem', marginTop: '0.2rem' }}>{errors[key]}</p>}
              </div>
            ))}

            {payError && (
              <div style={{ background: '#fef2f2', border: '1px solid #fca5a5', borderRadius: '8px', padding: '0.75rem', marginBottom: '0.75rem', color: '#dc2626', fontSize: '0.8rem' }}>
                {payError}
              </div>
            )}

            <div style={{ display: 'flex', gap: '0.75rem' }}>
              <button
                onClick={() => setStep('plan')}
                disabled={step === 'processing'}
                style={{ padding: '0.75rem 1rem', background: 'white', border: '1px solid #e2e8f0', borderRadius: '10px', cursor: 'pointer', fontSize: '0.875rem', color: '#475569' }}
              >
                Back
              </button>
              <button
                onClick={handlePay}
                disabled={step === 'processing'}
                style={{ flex: 1, padding: '0.75rem', background: step === 'processing' ? '#a5b4fc' : 'linear-gradient(135deg, #6366f1, #8b5cf6)', color: 'white', border: 'none', borderRadius: '10px', fontWeight: 700, fontSize: '0.95rem', cursor: step === 'processing' ? 'wait' : 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}
              >
                {step === 'processing' ? (
                  <><RefreshCw size={16} style={{ animation: 'spin 1s linear infinite' }} /> Opening payment...</>
                ) : (
                  <><Sparkles size={16} /> Pay ₹49/month</>
                )}
              </button>
            </div>

            <p style={{ textAlign: 'center', fontSize: '0.72rem', color: '#94a3b8', marginTop: '0.75rem' }}>
              Auto-renews on the same date each month · Cancel anytime from Razorpay dashboard
            </p>
          </div>
        )}
      </div>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  )
}
