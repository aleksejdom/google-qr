'use client'

import { useState, useTransition } from 'react'
import QRCode from 'qrcode'
import { Check, Copy, Download, ExternalLink, QrCode } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

/**
 * Website-QR: beliebige Website-URL eingeben → QR-Code, der direkt auf die Seite
 * fuehrt. Ohne Umweg ueber unsere Domain, ohne Tracking, nichts wird gespeichert.
 * QR wird komplett im Browser erzeugt.
 */

function normalizeUrl(raw: string): { url?: string; error?: string } {
  let value = raw.trim()
  if (!value) return { error: 'Bitte eine Website-Adresse eingeben.' }
  if (!/^[a-z][a-z0-9+.-]*:\/\//i.test(value)) value = `https://${value}`
  try {
    const parsed = new URL(value)
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return { error: 'Nur http- und https-Adressen sind moeglich.' }
    }
    if (!parsed.hostname.includes('.') && parsed.hostname !== 'localhost') {
      return { error: 'Das sieht nicht nach einer gueltigen Domain aus.' }
    }
    return { url: parsed.toString() }
  } catch {
    return { error: 'Ungueltige Adresse.' }
  }
}

function withUtm(url: string, source: string, medium: string, campaign: string) {
  const parsed = new URL(url)
  if (source) parsed.searchParams.set('utm_source', source)
  if (medium) parsed.searchParams.set('utm_medium', medium)
  if (campaign) parsed.searchParams.set('utm_campaign', campaign)
  return parsed.toString()
}

function fileSlug(url: string) {
  try {
    return new URL(url).hostname.replace(/^www\./, '').replace(/[^a-z0-9.-]/gi, '-')
  } catch {
    return 'website'
  }
}

export function QuickWebsiteQr() {
  const [input, setInput] = useState('')
  const [useUtm, setUseUtm] = useState(false)
  const [utmSource, setUtmSource] = useState('qr')
  const [utmMedium, setUtmMedium] = useState('print')
  const [utmCampaign, setUtmCampaign] = useState('')
  const [targetUrl, setTargetUrl] = useState<string | null>(null)
  const [pngUrl, setPngUrl] = useState<string | null>(null)
  const [svgUrl, setSvgUrl] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)
  const [pending, startTransition] = useTransition()

  function handleGenerate() {
    setError(null)
    setTargetUrl(null)
    setPngUrl(null)
    setSvgUrl(null)
    const result = normalizeUrl(input)
    if (!result.url) {
      setError(result.error ?? 'Ungueltige Adresse.')
      return
    }
    const finalUrl = useUtm
      ? withUtm(result.url, utmSource.trim(), utmMedium.trim(), utmCampaign.trim())
      : result.url
    startTransition(async () => {
      try {
        const options = {
          margin: 2,
          errorCorrectionLevel: 'M' as const,
          color: { dark: '#18181b', light: '#ffffff' },
        }
        const png = await QRCode.toDataURL(finalUrl, { ...options, width: 1000 })
        const svg = await QRCode.toString(finalUrl, { ...options, type: 'svg' })
        setTargetUrl(finalUrl)
        setPngUrl(png)
        setSvgUrl(`data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`)
      } catch {
        setError('QR-Code konnte nicht erzeugt werden (URL evtl. zu lang).')
      }
    })
  }

  const slug = targetUrl ? fileSlug(targetUrl) : 'website'

  return (
    <div className="space-y-3">
      <div className="space-y-1.5">
        <Label htmlFor="quickWebsiteUrl">Website-Adresse</Label>
        <p className="text-xs text-zinc-500">
          Startseite oder Unterseite, z. B. praxis-beispiel.de/termine – „https://“ wird automatisch ergaenzt.
        </p>
        <Input
          id="quickWebsiteUrl"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && input.trim()) {
              e.preventDefault()
              handleGenerate()
            }
          }}
          placeholder="https://www.beispiel.de"
          inputMode="url"
          autoComplete="url"
        />
      </div>

      <label className="flex items-center gap-2 text-sm text-zinc-700 dark:text-zinc-300">
        <input
          type="checkbox"
          checked={useUtm}
          onChange={(e) => setUseUtm(e.target.checked)}
          className="h-4 w-4 rounded border-zinc-300"
        />
        UTM-Parameter anhaengen (Scans in Google Analytics auswertbar)
      </label>

      {useUtm && (
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
          <div className="space-y-1">
            <Label htmlFor="utmSource" className="text-xs">utm_source</Label>
            <Input id="utmSource" value={utmSource} onChange={(e) => setUtmSource(e.target.value)} />
          </div>
          <div className="space-y-1">
            <Label htmlFor="utmMedium" className="text-xs">utm_medium</Label>
            <Input id="utmMedium" value={utmMedium} onChange={(e) => setUtmMedium(e.target.value)} />
          </div>
          <div className="space-y-1">
            <Label htmlFor="utmCampaign" className="text-xs">utm_campaign</Label>
            <Input
              id="utmCampaign"
              value={utmCampaign}
              onChange={(e) => setUtmCampaign(e.target.value)}
              placeholder="z. B. flyer-2027"
            />
          </div>
        </div>
      )}

      <Button
        type="button"
        className="w-full"
        disabled={pending || !input.trim()}
        onClick={handleGenerate}
      >
        <QrCode className="h-4 w-4" />
        {pending ? 'Erzeuge QR-Code …' : 'QR-Code zur Website erstellen'}
      </Button>
      {error && <p className="text-xs text-red-600">{error}</p>}

      {targetUrl && pngUrl && svgUrl && (
        <div className="space-y-3 rounded-md border border-emerald-200 bg-emerald-50/50 p-3 dark:border-emerald-900 dark:bg-emerald-950/20">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={pngUrl}
            alt="QR-Code zur Website"
            className="mx-auto h-48 w-48 rounded-md border border-zinc-200 bg-white"
          />
          <p className="text-center text-xs text-emerald-700 dark:text-emerald-400">
            Scan oeffnet direkt die Website
          </p>
          <p className="break-all font-mono text-[11px] text-zinc-500">{targetUrl}</p>
          <div className="flex flex-wrap gap-2">
            <a href={pngUrl} download={`website-qr-${slug}.png`}>
              <Button variant="outline" size="sm">
                <Download className="h-4 w-4" /> PNG
              </Button>
            </a>
            <a href={svgUrl} download={`website-qr-${slug}.svg`}>
              <Button variant="outline" size="sm">
                <Download className="h-4 w-4" /> SVG
              </Button>
            </a>
            <Button
              variant="outline"
              size="sm"
              onClick={async () => {
                await navigator.clipboard.writeText(targetUrl)
                setCopied(true)
                setTimeout(() => setCopied(false), 2000)
              }}
            >
              {copied ? <Check className="h-4 w-4 text-emerald-600" /> : <Copy className="h-4 w-4" />}
              {copied ? 'Kopiert' : 'Link'}
            </Button>
            <a href={targetUrl} target="_blank" rel="noopener noreferrer">
              <Button variant="outline" size="sm">
                <ExternalLink className="h-4 w-4" /> Testen
              </Button>
            </a>
          </div>
        </div>
      )}
    </div>
  )
}
