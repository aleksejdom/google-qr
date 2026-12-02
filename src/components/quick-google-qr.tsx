'use client'

import { useState, useTransition } from 'react'
import QRCode from 'qrcode'
import { Check, Copy, Download, QrCode } from 'lucide-react'
import { generateGoogleReviewLink } from '@/server/location-actions'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

/**
 * Schnell-QR: Google-Maps-Link des Unternehmens einfuegen → QR-Code, der direkt
 * den „Rezension schreiben"-Dialog von Google oeffnet. Ohne Umweg ueber unsere
 * Domain, ohne Tracking, nichts wird gespeichert. QR wird im Browser erzeugt.
 */
export function QuickGoogleQr({ compact = false }: { compact?: boolean }) {
  const [mapsUrl, setMapsUrl] = useState('')
  const [reviewUrl, setReviewUrl] = useState<string | null>(null)
  const [pngUrl, setPngUrl] = useState<string | null>(null)
  const [svgUrl, setSvgUrl] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)
  const [pending, startTransition] = useTransition()

  function handleGenerate() {
    setError(null)
    setReviewUrl(null)
    setPngUrl(null)
    setSvgUrl(null)
    startTransition(async () => {
      const result = await generateGoogleReviewLink(mapsUrl)
      if (!result.url) {
        setError(result.error ?? 'Generierung fehlgeschlagen')
        return
      }
      const options = {
        margin: 2,
        errorCorrectionLevel: 'M' as const,
        color: { dark: '#18181b', light: '#ffffff' },
      }
      const png = await QRCode.toDataURL(result.url, { ...options, width: 1000 })
      const svg = await QRCode.toString(result.url, { ...options, type: 'svg' })
      setReviewUrl(result.url)
      setPngUrl(png)
      setSvgUrl(`data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`)
    })
  }

  return (
    <div className="space-y-3">
      <div className="space-y-1.5">
        <Label htmlFor="quickMapsUrl">Google-Maps-Link des Unternehmens</Label>
        {!compact && (
          <p className="text-xs text-zinc-500">
            In Google Maps das Unternehmen oeffnen → „Teilen“ → „Link kopieren“ und hier einfuegen.
          </p>
        )}
        <Input
          id="quickMapsUrl"
          value={mapsUrl}
          onChange={(e) => setMapsUrl(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && mapsUrl.trim()) {
              e.preventDefault()
              handleGenerate()
            }
          }}
          placeholder="https://maps.app.goo.gl/…"
        />
      </div>
      <Button
        type="button"
        className="w-full"
        disabled={pending || !mapsUrl.trim()}
        onClick={handleGenerate}
      >
        <QrCode className="h-4 w-4" />
        {pending ? 'Erzeuge QR-Code …' : 'QR-Code zur Google-Bewertung erstellen'}
      </Button>
      {error && <p className="text-xs text-red-600">{error}</p>}

      {reviewUrl && pngUrl && svgUrl && (
        <div className="space-y-3 rounded-md border border-emerald-200 bg-emerald-50/50 p-3 dark:border-emerald-900 dark:bg-emerald-950/20">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={pngUrl}
            alt="QR-Code zur Google-Bewertung"
            className="mx-auto h-48 w-48 rounded-md border border-zinc-200 bg-white"
          />
          <p className="text-center text-xs text-emerald-700 dark:text-emerald-400">
            Scan oeffnet direkt „Rezension schreiben“ bei Google
          </p>
          <p className="break-all font-mono text-[11px] text-zinc-500">{reviewUrl}</p>
          <div className="flex flex-wrap gap-2">
            <a href={pngUrl} download="google-bewertung-qr.png">
              <Button variant="outline" size="sm">
                <Download className="h-4 w-4" /> PNG
              </Button>
            </a>
            <a href={svgUrl} download="google-bewertung-qr.svg">
              <Button variant="outline" size="sm">
                <Download className="h-4 w-4" /> SVG
              </Button>
            </a>
            <Button
              variant="outline"
              size="sm"
              onClick={async () => {
                await navigator.clipboard.writeText(reviewUrl)
                setCopied(true)
                setTimeout(() => setCopied(false), 2000)
              }}
            >
              {copied ? <Check className="h-4 w-4 text-emerald-600" /> : <Copy className="h-4 w-4" />}
              {copied ? 'Kopiert' : 'Link'}
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}
