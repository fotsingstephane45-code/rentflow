'use client'

import { useEffect, useState } from 'react'
import { Download, Languages } from 'lucide-react'

type InstallPrompt = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }> }

declare global {
  interface Window { __rfInstallPrompt?: InstallPrompt }
}

export function AppInstallButton({ compact = false }: { compact?: boolean }) {
  const [canInstall, setCanInstall] = useState(false)
  const [message, setMessage] = useState('')

  useEffect(() => {
    const onPrompt = (event: Event) => {
      event.preventDefault()
      window.__rfInstallPrompt = event as InstallPrompt
      setCanInstall(true)
    }
    const onInstalled = () => {
      window.__rfInstallPrompt = undefined
      setCanInstall(false)
      setMessage('RentFlow est installé sur cet appareil.')
    }
    window.addEventListener('beforeinstallprompt', onPrompt)
    window.addEventListener('appinstalled', onInstalled)
    return () => {
      window.removeEventListener('beforeinstallprompt', onPrompt)
      window.removeEventListener('appinstalled', onInstalled)
    }
  }, [])

  async function install() {
    if (window.__rfInstallPrompt) {
      await window.__rfInstallPrompt.prompt()
      const choice = await window.__rfInstallPrompt.userChoice
      if (choice.outcome === 'accepted') setMessage('Installation lancée.')
      window.__rfInstallPrompt = undefined
      setCanInstall(false)
      return
    }
    setMessage(/iphone|ipad|ipod/i.test(navigator.userAgent)
      ? 'Sur iPhone ou iPad : touchez Partager, puis « Sur l’écran d’accueil ».'
      : 'Dans le menu de votre navigateur, choisissez « Installer RentFlow » ou « Ajouter à l’écran d’accueil ».')
  }

  return <span className="site-tool-wrap">
    <button type="button" className={`install-button${compact ? ' install-button-compact' : ''}`} onClick={install}>
      <Download size={15} aria-hidden="true" />{compact ? <span>{canInstall ? 'Installer' : 'Télécharger'}</span> : 'Télécharger l’application'}
    </button>
    {message && <span role="status" className="site-tool-message">{message}</span>}
  </span>
}

export function LanguageSelector() {
  const [ready, setReady] = useState(false)
  const [locale, setLocale] = useState('fr')

  useEffect(() => {
    const match = document.cookie.match(/(?:^|;\s*)googtrans=\/fr\/(en|es)/)
    if (match) setLocale(match[1])
  }, [])

  function translate(nextLocale: string) {
    setLocale(nextLocale)
    if (nextLocale === 'fr') {
      document.cookie = 'googtrans=;path=/;max-age=0'
      document.cookie = 'googtrans=;path=/;domain=' + location.hostname + ';max-age=0'
      location.reload()
      return
    }
    const select = document.querySelector<HTMLSelectElement>('.goog-te-combo')
    if (select) {
      select.value = nextLocale
      select.dispatchEvent(new Event('change', { bubbles: true }))
      return
    }
    setReady(true)
    const callback = () => {
      const TranslateElement = window.google?.translate?.TranslateElement
      if (!TranslateElement) return
      new TranslateElement({ pageLanguage: 'fr', includedLanguages: 'en,es', autoDisplay: false }, 'google_translate_element')
      window.setTimeout(() => {
        const combo = document.querySelector<HTMLSelectElement>('.goog-te-combo')
        if (combo) {
          combo.value = nextLocale
          combo.dispatchEvent(new Event('change', { bubbles: true }))
        }
      }, 500)
    }
    window.__rfGoogleTranslateInit = callback
    if (!document.querySelector('#google-translate-script')) {
      const script = document.createElement('script')
      script.id = 'google-translate-script'
      script.src = 'https://translate.google.com/translate_a/element.js?cb=__rfGoogleTranslateInit'
      document.head.appendChild(script)
    } else if (window.google?.translate) callback()
  }

  return <label className="language-picker" aria-label="Choisir la langue">
    <Languages size={15} aria-hidden="true" />
    <select value={locale} onChange={event => translate(event.target.value)} aria-label="Langue">
      <option value="fr">FR</option><option value="en">EN</option><option value="es">ES</option>
    </select>
    {ready && <span id="google_translate_element" className="google-translate-host" />}
  </label>
}

declare global {
  interface Window {
    google?: { translate?: { TranslateElement: new (options: { pageLanguage: string; includedLanguages: string; autoDisplay: boolean }, elementId: string) => unknown } }
    __rfGoogleTranslateInit?: () => void
  }
}
