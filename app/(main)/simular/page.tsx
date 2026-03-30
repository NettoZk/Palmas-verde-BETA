'use client'

import { useState } from 'react'
import { useSpecies } from '@/hooks/use-species'
import { SpeciesCard } from '@/components/species-card'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import { Slider } from '@/components/ui/slider'
import { Switch } from '@/components/ui/switch'
import { Leaf, Zap, CornerUpRight, Ruler, Search, TreeDeciduous, Info } from 'lucide-react'
import { SimulationParams, Species } from '@/types'
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"

export default function SimularPage() {
  const { regras, loading, error, filterSpecies } = useSpecies()
  const [params, setParams] = useState<SimulationParams>({
    larguraCalcada: 2.0,
    temRedeEletrica: false,
    proximoEsquina: false,
  })
  const [results, setResults] = useState<Species[] | null>(null)
  const [hasSearched, setHasSearched] = useState(false)

  const handleSimulate = () => {
    const filtered = filterSpecies(params)
    setResults(filtered)
    setHasSearched(true)
  }

  const handleReset = () => {
    setParams({
      larguraCalcada: 2.0,
      temRedeEletrica: false,
      proximoEsquina: false,
    })
    setResults(null)
    setHasSearched(false)
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <TreeDeciduous className="w-12 h-12 text-primary animate-pulse" />
          <p className="text-muted-foreground">Carregando dados...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <Card className="w-full max-w-md">
          <CardContent className="p-6 text-center">
            <p className="text-destructive">{error}</p>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <TooltipProvider>
      <main className="min-h-screen">
        {/* Header */}
        <header className="bg-primary text-primary-foreground">
          <div className="max-w-lg mx-auto px-4 py-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-primary-foreground/20 rounded-full flex items-center justify-center">
                <Leaf className="w-5 h-5" />
              </div>
              <div>
                <h1 className="text-xl font-bold">Simulador de Plantio</h1>
                <p className="text-primary-foreground/80 text-sm">Encontre a árvore ideal</p>
              </div>
            </div>
          </div>
        </header>

        <div className="max-w-lg mx-auto px-4 py-6 space-y-6">
          {/* Form Card */}
          <Card className="border-border/50 shadow-sm">
            <CardHeader>
              <CardTitle className="text-lg">Informe as condições do local</CardTitle>
              <CardDescription>
                Preencha os dados abaixo para descobrir as espécies adequadas
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Largura da Calçada */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Ruler className="w-4 h-4 text-muted-foreground" />
                    <Label>Largura da calçada</Label>
                    <Tooltip>
                      <TooltipTrigger>
                        <Info className="w-4 h-4 text-muted-foreground" />
                      </TooltipTrigger>
                      <TooltipContent>
                        <p className="max-w-xs">{regras?.mensagens.ajudaLargura}</p>
                      </TooltipContent>
                    </Tooltip>
                  </div>
                  <span className="font-semibold text-primary">{params.larguraCalcada.toFixed(1)}m</span>
                </div>
                <Slider
                  value={[params.larguraCalcada]}
                  onValueChange={([value]) => setParams({ ...params, larguraCalcada: value })}
                  min={1.0}
                  max={5.0}
                  step={0.5}
                  className="w-full"
                />
                <div className="flex justify-between text-xs text-muted-foreground">
                  <span>1.0m</span>
                  <span>2.5m</span>
                  <span>5.0m</span>
                </div>
              </div>

              {/* Rede Elétrica */}
              <div className="flex items-center justify-between py-3 border-t border-border">
                <div className="flex items-center gap-2">
                  <Zap className="w-4 h-4 text-muted-foreground" />
                  <div>
                    <Label>Há rede elétrica?</Label>
                    <p className="text-xs text-muted-foreground">Fios passando acima do local</p>
                  </div>
                </div>
                <Switch
                  checked={params.temRedeEletrica}
                  onCheckedChange={(checked) => setParams({ ...params, temRedeEletrica: checked })}
                />
              </div>

              {/* Próximo de Esquina */}
              <div className="flex items-center justify-between py-3 border-t border-border">
                <div className="flex items-center gap-2">
                  <CornerUpRight className="w-4 h-4 text-muted-foreground" />
                  <div>
                    <Label>Próximo de esquina?</Label>
                    <p className="text-xs text-muted-foreground">Menos de 5 metros da esquina</p>
                  </div>
                </div>
                <Switch
                  checked={params.proximoEsquina}
                  onCheckedChange={(checked) => setParams({ ...params, proximoEsquina: checked })}
                />
              </div>

              {/* Buttons */}
              <div className="flex gap-3 pt-4">
                <Button
                  variant="outline"
                  className="flex-1"
                  onClick={handleReset}
                >
                  Limpar
                </Button>
                <Button
                  className="flex-1"
                  onClick={handleSimulate}
                >
                  <Search className="w-4 h-4 mr-2" />
                  Buscar
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Results */}
          {hasSearched && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-semibold text-foreground">
                  {results && results.length > 0
                    ? `${results.length} espécie${results.length > 1 ? 's' : ''} encontrada${results.length > 1 ? 's' : ''}`
                    : 'Nenhuma espécie encontrada'}
                </h2>
              </div>

              {results && results.length > 0 ? (
                <div className="space-y-4">
                  {results.map((species) => (
                    <SpeciesCard key={species.id} species={species} />
                  ))}
                </div>
              ) : (
                <Card className="border-border/50">
                  <CardContent className="p-6 text-center">
                    <TreeDeciduous className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                    <p className="text-muted-foreground">
                      {regras?.mensagens.semResultados}
                    </p>
                    <p className="text-sm text-muted-foreground mt-2">
                      Tente aumentar a largura da calçada ou remover restrições.
                    </p>
                  </CardContent>
                </Card>
              )}
            </div>
          )}
        </div>
      </main>
    </TooltipProvider>
  )
}
