export interface Species {
  id: number
  nomePopular: string
  nomeCientifico: string
  porte: 'pequeno' | 'medio' | 'grande'
  alturaMedia: string
  raiz: 'nao_agressiva' | 'agressiva'
  larguraMinCalcada: number
  permiteRedeEletrica: boolean
  permiteEsquina: boolean
  distanciaMinEsquina: number
  tipoFruto: 'pequeno' | 'medio' | 'grande'
  nivelSujeira: 'baixo' | 'medio' | 'alto'
  indicadaParaCalcada: boolean
  descricao: string
  justificativa: string
  imagem: string
}

export interface SpeciesData {
  species: Species[]
}

export interface RegrasGerais {
  distanciaMinEsquina: number
  calcadaMinima: {
    pequeno: number
    medio: number
    grande: number
  }
  bloquearFrutoGrande: boolean
  bloquearRaizAgressiva: boolean
}

export interface Contato {
  telefone: string
  whatsapp: string
  secretaria: string
  mensagemPadrao: string
}

export interface Mensagens {
  semResultados: string
  ajudaLargura: string
  ajudaRedeEletrica: string
  ajudaEsquina: string
}

export interface RegrasData {
  regrasGerais: RegrasGerais
  mensagens: Mensagens
  contato: Contato
}

export interface TreeRecord {
  id?: string
  userId: string
  especie: string
  especieId: number
  imageUrl: string
  latitude: number
  longitude: number
  data: Date
  nomePopular: string
}

export interface SimulationParams {
  larguraCalcada: number
  temRedeEletrica: boolean
  proximoEsquina: boolean
}
