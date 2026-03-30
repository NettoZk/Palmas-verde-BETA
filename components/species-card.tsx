'use client'

import { Species } from '@/types'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { TreeDeciduous, Ruler, Zap, CornerUpRight, Leaf } from 'lucide-react'

interface SpeciesCardProps {
  species: Species
}

const porteColors = {
  pequeno: 'bg-chart-1',
  medio: 'bg-accent',
  grande: 'bg-chart-3',
}

const porteLabels = {
  pequeno: 'Pequeno',
  medio: 'Médio',
  grande: 'Grande',
}

export function SpeciesCard({ species }: SpeciesCardProps) {
  return (
    <Card className="border-border/50 shadow-sm overflow-hidden">
      {/* Image placeholder */}
      <div className="h-40 bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center">
        <TreeDeciduous className="w-16 h-16 text-primary/40" />
      </div>
      
      <CardHeader className="pb-2">
        <div className="flex items-start justify-between gap-2">
          <div>
            <CardTitle className="text-lg">{species.nomePopular}</CardTitle>
            <p className="text-sm text-muted-foreground italic">{species.nomeCientifico}</p>
          </div>
          <Badge className={`${porteColors[species.porte]} text-primary-foreground`}>
            {porteLabels[species.porte]}
          </Badge>
        </div>
      </CardHeader>
      
      <CardContent className="space-y-4">
        <p className="text-sm text-foreground">{species.descricao}</p>
        
        {/* Characteristics */}
        <div className="grid grid-cols-2 gap-2 text-sm">
          <div className="flex items-center gap-2 text-muted-foreground">
            <Ruler className="w-4 h-4" />
            <span>Altura: {species.alturaMedia}</span>
          </div>
          <div className="flex items-center gap-2 text-muted-foreground">
            <Leaf className="w-4 h-4" />
            <span>Calçada: {'>='} {species.larguraMinCalcada}m</span>
          </div>
          {species.permiteRedeEletrica && (
            <div className="flex items-center gap-2 text-primary">
              <Zap className="w-4 h-4" />
              <span>OK Rede Elétrica</span>
            </div>
          )}
          {species.permiteEsquina && (
            <div className="flex items-center gap-2 text-primary">
              <CornerUpRight className="w-4 h-4" />
              <span>OK Esquina</span>
            </div>
          )}
        </div>
        
        {/* Justification */}
        <div className="bg-secondary/50 rounded-lg p-3">
          <p className="text-xs font-medium text-foreground mb-1">Por que é indicada?</p>
          <p className="text-xs text-muted-foreground">{species.justificativa}</p>
        </div>
      </CardContent>
    </Card>
  )
}
