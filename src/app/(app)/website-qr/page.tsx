import { requireSession } from '@/lib/session'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { QuickWebsiteQr } from '@/components/quick-website-qr'

export default async function WebsiteQrPage() {
  await requireSession()

  return (
    <div className="mx-auto max-w-xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Website-QR</h1>
        <p className="text-sm text-zinc-500">
          QR-Code, der direkt auf eine Website fuehrt – fuer Flyer, Visitenkarten, Aufsteller oder Praxisschilder.
        </p>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>QR-Code zur Website</CardTitle>
          <CardDescription>Adresse einfuegen, QR-Code herunterladen, fertig.</CardDescription>
        </CardHeader>
        <CardContent>
          <QuickWebsiteQr />
        </CardContent>
      </Card>
    </div>
  )
}
