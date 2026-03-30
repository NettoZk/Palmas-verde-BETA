'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Phone, MessageCircle, MapPin, ExternalLink, Building2, Clock, AlertTriangle } from 'lucide-react'
import { RegrasData } from '@/types'

const problemTypes = [
  { value: 'avaliacao', label: 'Avaliação de árvore', description: 'Solicitar análise técnica' },
  { value: 'corte', label: 'Solicitação de corte', description: 'Árvore em risco ou morta' },
  { value: 'poda', label: 'Poda de árvore', description: 'Galhos interferindo em estruturas' },
  { value: 'recolhimento', label: 'Recolhimento', description: 'Galhos ou árvore caída' },
  { value: 'outro', label: 'Outro assunto', description: 'Dúvidas ou sugestões' },
]

export default function ContatoPage() {
  const [regras, setRegras] = useState<RegrasData | null>(null)
  const [problemType, setProblemType] = useState('avaliacao')
  const [description, setDescription] = useState('')
  const [location, setLocation] = useState<{ lat: number; lng: number } | null>(null)
  const [loadingLocation, setLoadingLocation] = useState(false)

  useEffect(() => {
    async function loadRegras() {
      try {
        const res = await fetch('/data/regras.json')
        const data: RegrasData = await res.json()
        setRegras(data)
      } catch (error) {
        console.error('Error loading regras:', error)
      }
    }
    loadRegras()
  }, [])

  const getCurrentLocation = () => {
    setLoadingLocation(true)
    if ('geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setLocation({
            lat: position.coords.latitude,
            lng: position.coords.longitude,
          })
          setLoadingLocation(false)
        },
        (error) => {
          console.error('Error getting location:', error)
          setLoadingLocation(false)
        }
      )
    }
  }

  const buildWhatsAppMessage = () => {
    const selectedProblem = problemTypes.find((p) => p.value === problemType)
    let message = `Olá! Gostaria de fazer uma solicitação à Secretaria de Zeladoria Urbana.\n\n`
    message += `*Tipo de Solicitação:* ${selectedProblem?.label}\n\n`
    
    if (description) {
      message += `*Descrição:*\n${description}\n\n`
    }
    
    if (location) {
      message += `*Localização:*\nhttps://www.google.com/maps?q=${location.lat},${location.lng}\n\n`
    }
    
    message += `Enviado pelo app Palmas Verde`
    
    return encodeURIComponent(message)
  }

  const openWhatsApp = () => {
    const message = buildWhatsAppMessage()
    const whatsappNumber = regras?.contato.whatsapp || '556332127426'
    window.open(`https://wa.me/${whatsappNumber}?text=${message}`, '_blank')
  }

  const callPhone = () => {
    const phone = regras?.contato.telefone.replace('-', '') || '6332127426'
    window.open(`tel:+55${phone}`, '_self')
  }

  return (
    <main className="min-h-screen">
      {/* Header */}
      <header className="bg-primary text-primary-foreground">
        <div className="max-w-lg mx-auto px-4 py-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-primary-foreground/20 rounded-full flex items-center justify-center">
              <Phone className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-xl font-bold">Contatar Prefeitura</h1>
              <p className="text-primary-foreground/80 text-sm">Secretaria de Zeladoria Urbana</p>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-lg mx-auto px-4 py-6 space-y-6">
        {/* Info Card */}
        <Card className="bg-secondary/50 border-border/50">
          <CardContent className="p-4">
            <div className="flex gap-3">
              <Building2 className="w-5 h-5 text-primary shrink-0 mt-0.5" />
              <div className="space-y-2">
                <p className="text-sm text-foreground">
                  Os pedidos para avaliação, corte ou recolhimento de árvores podem ser feitos diretamente à{' '}
                  <strong>Secretaria Municipal de Zeladoria Urbana</strong> pelo telefone{' '}
                  <strong>(63) 3212-7426</strong>, canal oficial para registro das solicitações.
                </p>
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <Clock className="w-4 h-4" />
                  <span>Atendimento: Segunda a Sexta, 8h às 18h</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Contact Form */}
        <Card className="border-border/50 shadow-sm">
          <CardHeader>
            <CardTitle className="text-lg">Preparar Mensagem</CardTitle>
            <CardDescription>
              Monte sua solicitação para enviar via WhatsApp
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Problem Type */}
            <div className="space-y-3">
              <Label>Tipo de solicitação</Label>
              <RadioGroup value={problemType} onValueChange={setProblemType}>
                {problemTypes.map((type) => (
                  <div
                    key={type.value}
                    className="flex items-start space-x-3 p-3 rounded-lg border border-border hover:bg-secondary/50 cursor-pointer transition-colors"
                    onClick={() => setProblemType(type.value)}
                  >
                    <RadioGroupItem value={type.value} id={type.value} className="mt-1" />
                    <div className="flex-1">
                      <label htmlFor={type.value} className="font-medium text-foreground cursor-pointer">
                        {type.label}
                      </label>
                      <p className="text-sm text-muted-foreground">{type.description}</p>
                    </div>
                  </div>
                ))}
              </RadioGroup>
            </div>

            {/* Description */}
            <div className="space-y-2">
              <Label htmlFor="description">Descrição do problema</Label>
              <Textarea
                id="description"
                placeholder="Descreva detalhes sobre a situação..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={4}
              />
            </div>

            {/* Location */}
            <div className="space-y-2">
              <Label>Localização (opcional)</Label>
              <Button
                variant="outline"
                className="w-full"
                onClick={getCurrentLocation}
                disabled={loadingLocation}
              >
                <MapPin className="w-4 h-4 mr-2" />
                {loadingLocation ? 'Obtendo localização...' : location ? 'Localização capturada' : 'Adicionar localização atual'}
              </Button>
              {location && (
                <p className="text-xs text-muted-foreground text-center">
                  {location.lat.toFixed(6)}, {location.lng.toFixed(6)}
                </p>
              )}
            </div>

            {/* Warning */}
            <div className="flex items-start gap-3 p-3 bg-accent/10 rounded-lg">
              <AlertTriangle className="w-5 h-5 text-accent shrink-0 mt-0.5" />
              <p className="text-sm text-muted-foreground">
                Para situações de emergência (árvore caída, risco iminente), ligue diretamente para o telefone da secretaria.
              </p>
            </div>

            {/* Actions */}
            <div className="space-y-3">
              <Button
                className="w-full"
                size="lg"
                onClick={openWhatsApp}
              >
                <MessageCircle className="w-5 h-5 mr-2" />
                Enviar via WhatsApp
                <ExternalLink className="w-4 h-4 ml-2" />
              </Button>
              
              <Button
                variant="outline"
                className="w-full"
                size="lg"
                onClick={callPhone}
              >
                <Phone className="w-5 h-5 mr-2" />
                Ligar para (63) 3212-7426
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Additional Info */}
        <Card className="border-border/50">
          <CardContent className="p-4">
            <h3 className="font-semibold text-foreground mb-3">Informações Importantes</h3>
            <ul className="space-y-3 text-sm text-muted-foreground">
              <li className="flex items-start gap-2">
                <span className="w-1.5 h-1.5 bg-primary rounded-full mt-2 shrink-0" />
                O corte de árvores requer autorização prévia da prefeitura
              </li>
              <li className="flex items-start gap-2">
                <span className="w-1.5 h-1.5 bg-primary rounded-full mt-2 shrink-0" />
                A poda irregular pode resultar em multa ambiental
              </li>
              <li className="flex items-start gap-2">
                <span className="w-1.5 h-1.5 bg-primary rounded-full mt-2 shrink-0" />
                Árvores em área pública são de responsabilidade do município
              </li>
              <li className="flex items-start gap-2">
                <span className="w-1.5 h-1.5 bg-primary rounded-full mt-2 shrink-0" />
                Para plantio em calçadas, consulte o Manual de Arborização
              </li>
            </ul>
          </CardContent>
        </Card>
      </div>
    </main>
  )
}
