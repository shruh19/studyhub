const GA_ID = import.meta.env.VITE_GA_ID

export function initAnalytics() {
  if (!GA_ID) return
  const script = document.createElement('script')
  script.async = true
  script.src = `https://www.googletagmanager.com/gtag/js?id=${GA_ID}`
  document.head.appendChild(script)
  window.dataLayer = window.dataLayer || []
  function gtag() { window.dataLayer.push(arguments) }
  window.gtag = gtag
  gtag('js', new Date())
  gtag('config', GA_ID, { send_page_view: false })
}

export function trackPage(path) {
  if (!GA_ID || !window.gtag) return
  window.gtag('event', 'page_view', { page_path: path, page_title: document.title })
}
