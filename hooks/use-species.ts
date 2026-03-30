import { useState, useEffect } from 'react'
import { Species, SpeciesData, RegrasData, SimulationParams } from '@/types'

export function useSpecies() {
  const [species, setSpecies] = useState<Species[]>([])
  const [regras, setRegras] = useState<RegrasData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    async function loadData() {
      try {
        const [speciesRes, regrasRes] = await Promise.all([
          fetch('/data/species.json'),
          fetch('/data/regras.json'),
        ])

        if (!speciesRes.ok || !regrasRes.ok) {
          throw new Error('Erro ao carregar dados')
        }

        const speciesData: SpeciesData = await speciesRes.json()
        const regrasData: RegrasData = await regrasRes.json()

        setSpecies(speciesData.species)
        setRegras(regrasData)
      } catch (err) {
        setError('Erro ao carregar dados das espécies')
        console.error(err)
      } finally {
        setLoading(false)
      }
    }

    loadData()
  }, [])

  const filterSpecies = (params: SimulationParams): Species[] => {
    if (!regras) return []

    return species.filter((sp) => {
      // Regra 1: Largura da calçada deve ser >= largura mínima da espécie
      if (params.larguraCalcada < sp.larguraMinCalcada) {
        return false
      }

      // Regra 2: Se há rede elétrica, a espécie deve permitir
      if (params.temRedeEletrica && !sp.permiteRedeEletrica) {
        return false
      }

      // Regra 3: Se próximo de esquina, a espécie deve permitir
      if (params.proximoEsquina && !sp.permiteEsquina) {
        return false
      }

      // Regra 4: Bloquear fruto grande (quando regra ativa)
      if (regras.regrasGerais.bloquearFrutoGrande && sp.tipoFruto === 'grande') {
        return false
      }

      // Regra 5: Bloquear raiz agressiva (quando regra ativa)
      if (regras.regrasGerais.bloquearRaizAgressiva && sp.raiz === 'agressiva') {
        return false
      }

      return true
    })
  }

  return {
    species,
    regras,
    loading,
    error,
    filterSpecies,
  }
}
