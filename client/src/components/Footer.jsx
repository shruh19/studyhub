import { useState } from 'react'
import { X } from 'lucide-react'

const CONTENT = {
  about: {
    title: 'About Us',
    body: `StudyHub is a free online study platform built for KAS (Karnataka Administrative Service) and IAS (UPSC) aspirants.

We provide:
• Chapter-wise study material covering the full syllabus
• Daily current affairs with exam-relevant summaries
• Previous year question papers with direct downloads
• Personal notes and study planner
• AI-assisted explanations and summaries

StudyHub was created by aspirants, for aspirants — with the belief that quality exam preparation material should be free and accessible to everyone.

Our content is curated by subject experts and updated regularly to reflect the latest syllabus and exam patterns.`,
  },
  contact: {
    title: 'Contact Us',
    body: `For questions, feedback, or support:

📧 Email: studyhubkas@gmail.com

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Copyright / Content Complaints

If you are a content creator or rights holder and believe any content on StudyHub infringes your copyright, please email us at:

📧 copyright@studyhubkas.in

Include:
• Your name and contact information
• A description of the copyrighted work
• The URL of the infringing content

We take all copyright notices seriously and will respond within 48 hours. Verified complaints will result in prompt removal of the content.

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

YouTube Content

Embedded videos on StudyHub are from public YouTube channels and are displayed with full attribution including channel name and a link to the original video. We never download or re-host video content. If you are a creator and wish your content removed, email us at the address above.`,
  },
  privacy: {
    title: 'Privacy Policy',
    body: `Last updated: December 2026

1. Information We Collect
We collect your name, email address, and password when you register. We also collect notes and study data you create on the platform.

2. How We Use Your Information
Your information is used solely to provide the StudyHub service — including saving your notes, tracking study progress, and personalising your experience. We do not sell your data to third parties.

3. Cookies & Analytics
We use Google Analytics and Google Tag Manager to understand how users interact with the platform. These services may set cookies. You can opt out via your browser settings.

4. Google AdSense
We display ads via Google AdSense. Google may use cookies to show personalised ads based on your browsing activity. See Google's Privacy Policy at policies.google.com/privacy for details.

5. Data Storage
Your data is stored securely on Supabase (hosted on AWS). Passwords are hashed using bcrypt and are never stored in plain text.

6. Data Deletion
You can request deletion of your account and all associated data by emailing studyhubkas@gmail.com.

7. Contact
For privacy-related questions, contact us at studyhubkas@gmail.com.`,
  },
  terms: {
    title: 'Terms & Conditions',
    body: `Last updated: December 2026

By using StudyHub, you agree to these terms.

1. Use of the Platform
StudyHub is provided free of charge for personal, educational, non-commercial use. You may not copy, redistribute, or sell any content from this platform.

2. User Accounts
You are responsible for maintaining the confidentiality of your account. Do not share your credentials with others.

3. User-Generated Content
When you submit chapters or notes for community sharing, you grant StudyHub a non-exclusive licence to display that content on the platform. You confirm you have the right to submit the content.

4. Content Accuracy
Study material on StudyHub is for reference purposes only. While we strive for accuracy, we do not guarantee the content is error-free or up to date with the latest syllabus. Always verify with official sources (KPSC/UPSC official websites).

5. Embedded YouTube Content
We embed publicly available YouTube videos for educational supplementary purposes. We display the original channel name and link to the source. All intellectual property rights remain with the original creators.

6. Limitation of Liability
StudyHub is not responsible for any exam outcomes or decisions made based on content from this platform. Use it as one of many study resources.

7. Changes to Terms
We may update these terms. Continued use of the platform after changes constitutes acceptance.`,
  },
  disclaimer: {
    title: 'Disclaimer',
    body: `Educational Purpose Only

The content on StudyHub — including study notes, current affairs summaries, and previous year questions — is provided for educational reference purposes only.

Exam Outcomes
StudyHub does not guarantee success in any examination. Results depend on individual preparation, effort, and other factors. This platform is a supplementary study aid, not a replacement for thorough personal study.

Content Accuracy
While we make every effort to ensure accuracy, we do not guarantee that all content is error-free, complete, or current. Always verify important facts with official sources:
• KPSC: kpsc.karnataka.gov.in
• UPSC: upsc.gov.in

Third-Party Content
Links to external websites and embedded YouTube videos are provided for reference. StudyHub is not responsible for the content, accuracy, or availability of third-party resources.

Copyright
Study material on this platform is either original content, created by community contributors, or reproduced from public domain / government sources. If you believe any content infringes your copyright, please contact us at studyhubkas@gmail.com.`,
  },
}

export default function Footer() {
  const [modal, setModal] = useState(null)

  return (
    <>
      <div style={{
        borderTop: '1px solid #e2e8f0',
        background: '#f8fafc',
        padding: '0.75rem 1.5rem',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '1.5rem',
        flexWrap: 'wrap',
        flexShrink: 0,
      }}>
        {Object.entries(CONTENT).map(([key, { title }]) => (
          <button
            key={key}
            onClick={() => setModal(key)}
            style={{
              background: 'none', border: 'none', cursor: 'pointer',
              fontSize: '0.75rem', color: '#64748b', padding: '2px 0',
              textDecoration: 'none',
            }}
            onMouseEnter={e => e.currentTarget.style.color = '#6366f1'}
            onMouseLeave={e => e.currentTarget.style.color = '#64748b'}
          >
            {title}
          </button>
        ))}
        <span style={{ fontSize: '0.72rem', color: '#94a3b8' }}>
          © {new Date().getFullYear()} StudyHub
        </span>
      </div>

      {modal && (
        <div
          style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 2000, padding: '1rem' }}
          onClick={() => setModal(null)}
        >
          <div
            style={{ background: 'white', borderRadius: '14px', width: '100%', maxWidth: '600px', maxHeight: '80vh', display: 'flex', flexDirection: 'column', boxShadow: '0 20px 60px rgba(0,0,0,0.2)' }}
            onClick={e => e.stopPropagation()}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '1.25rem 1.5rem', borderBottom: '1px solid #e2e8f0' }}>
              <h2 style={{ fontSize: '1.1rem', fontWeight: 700, color: '#1e293b' }}>{CONTENT[modal].title}</h2>
              <button onClick={() => setModal(null)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#94a3b8', display: 'flex' }}>
                <X size={20} />
              </button>
            </div>
            <div style={{ padding: '1.25rem 1.5rem', overflowY: 'auto', flex: 1 }}>
              <pre style={{ fontFamily: 'inherit', fontSize: '0.875rem', color: '#374151', lineHeight: 1.75, whiteSpace: 'pre-wrap', margin: 0 }}>
                {CONTENT[modal].body}
              </pre>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
