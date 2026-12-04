import { useEffect } from 'react'

const SITE = 'StudyHubKAS'

export function usePageSEO({ title, description }) {
  useEffect(() => {
    document.title = title ? `${title} | ${SITE}` : `${SITE} — Free KAS & IAS Exam Preparation`

    let metaDesc = document.querySelector('meta[name="description"]')
    if (!metaDesc) {
      metaDesc = document.createElement('meta')
      metaDesc.name = 'description'
      document.head.appendChild(metaDesc)
    }
    if (description) metaDesc.content = description

    // Keep OG tags in sync
    const ogTitle = document.querySelector('meta[property="og:title"]')
    if (ogTitle) ogTitle.content = document.title

    const ogDesc = document.querySelector('meta[property="og:description"]')
    if (ogDesc && description) ogDesc.content = description
  }, [title, description])
}
