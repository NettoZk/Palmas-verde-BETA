'use client'

import Link from 'next/link'
import { TreeAnimation } from '@/components/tree-animation'
import { TreeCounter } from '@/components/tree-counter'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Leaf, MapPin, MessageCircle, ArrowRight } from 'lucide-react'
import { useAuth } from '@/contexts/auth-context'

const actionCards = [
  {
    title: 'Simular Plantio',
    description: 'Descubra qual árvore plantar no seu local',
    icon: Leaf,
    href: '/simular',
    color: 'bg-primary',
  },
  {
    title: 'Registrar Árvore',
    description: 'Marque uma árvore plantada no mapa',
    icon: MapPin,
    href: '/registrar',
    color: 'bg-accent',
  },
  {
    title: 'Contatar Prefeitura',
    description: 'Fale com a Secretaria de Zeladoria',
    icon: MessageCircle,
    href: '/contato',
    color: 'bg-chart-3',
  },
]

export default function HomePage() {
  const { user, loading } = useAuth()

  return (
    <main className="min-h-screen">
      {/* Header */}
      <header className="bg-primary text-primary-foreground">
        <div className="max-w-lg mx-auto px-4 pt-8 pb-16">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-2xl font-bold">Palmas Verde</h1>
              <p className="text-primary-foreground/80 text-sm">Arborização Urbana</p>
            </div>
            {!loading && !user && (
              <Link href="/login">
                <Button variant="secondary" size="sm">
                  Entrar
                </Button>
              </Link>
            )}
            {!loading && user && (
              <Link href="/perfil">
                <div className="w-10 h-10 bg-primary-foreground/20 rounded-full flex items-center justify-center">
                  <span className="text-sm font-medium">
                    {user.displayName?.charAt(0).toUpperCase() || user.email?.charAt(0).toUpperCase()}
                  </span>
                </div>
              </Link>
            )}
          </div>

          {/* Tree Animation */}
          <div className="flex justify-center">
            <TreeAnimation className="w-40 h-40 animate-float" />
          </div>
        </div>
      </header>

      {/* Content */}
      <div className="max-w-lg mx-auto px-4 -mt-8">
        {/* Counter Card */}
        <div className="mb-8">
          <TreeCounter />
        </div>

        {/* Welcome Message */}
        <div className="text-center mb-8">
          <h2 className="text-xl font-semibold text-foreground mb-2 text-balance">
            Plante a árvore certa no lugar certo
          </h2>
          <p className="text-muted-foreground text-sm text-pretty">
            Use nosso simulador para descobrir as melhores espécies para o seu espaço, seguindo o Manual de Arborização Urbana de Palmas.
          </p>
        </div>

        {/* Action Cards */}
        <div className="space-y-4 mb-8">
          {actionCards.map((card) => (
            <Link key={card.href} href={card.href}>
              <Card className="border-border/50 shadow-sm hover:shadow-md transition-shadow cursor-pointer">
                <CardContent className="p-4">
                  <div className="flex items-center gap-4">
                    <div className={`${card.color} w-12 h-12 rounded-xl flex items-center justify-center shrink-0`}>
                      <card.icon className="w-6 h-6 text-primary-foreground" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold text-foreground">{card.title}</h3>
                      <p className="text-sm text-muted-foreground">{card.description}</p>
                    </div>
                    <ArrowRight className="w-5 h-5 text-muted-foreground shrink-0" />
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>

        {/* Info Section */}
        <Card className="bg-secondary/50 border-border/50">
          <CardContent className="p-4">
            <h3 className="font-semibold text-foreground mb-2">Por que plantar corretamente?</h3>
            <ul className="text-sm text-muted-foreground space-y-2">
              <li className="flex items-start gap-2">
                <span className="w-1.5 h-1.5 bg-primary rounded-full mt-2 shrink-0" />
                Evita danos às calçadas e encanamentos
              </li>
              <li className="flex items-start gap-2">
                <span className="w-1.5 h-1.5 bg-primary rounded-full mt-2 shrink-0" />
                Previne conflitos com a rede elétrica
              </li>
              <li className="flex items-start gap-2">
                <span className="w-1.5 h-1.5 bg-primary rounded-full mt-2 shrink-0" />
                Melhora a mobilidade urbana
              </li>
              <li className="flex items-start gap-2">
                <span className="w-1.5 h-1.5 bg-primary rounded-full mt-2 shrink-0" />
                Contribui para uma cidade mais verde
              </li>
            </ul>
          </CardContent>
        </Card>
      </div>
    </main>
  )
}
