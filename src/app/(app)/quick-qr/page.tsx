import { requireSession } from '@/lib/session'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { QuickGoogleQr } from '@/components/quick-google-qr'

export default async function QuickQrPage() {
  await requireSession()

  return (
    <div className="mx-auto max-w-xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Google-QR</h1>
        <p className="text-sm text-zinc-500">
          QR-Code, der direkt zur Google-Bewertung fuehrt – ohne Funnel, ohne Umweg, ohne Standort anzulegen.
        </p>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>QR-Code zur Google-Bewertung</CardTitle>
          <CardDescription>Maps-Link einfuegen, QR-Code herunterladen, fertig.</CardDescription>
        </CardHeader>
        <CardContent>
          <QuickGoogleQr />
        </CardContent>
      </Card>
    </div>
  )
}
