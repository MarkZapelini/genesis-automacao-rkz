export type Coordinate = {
  latitude: number
  longitude: number
}

export type PoleEquipment = 'transformador' | 'caixa' | 'chave' | 'nenhum'

export type Pole = {
  id: string
  code: string
  position: Coordinate
  equipment: PoleEquipment[]
  notes: string
}

export type NetworkSegment = {
  id: string
  fromPoleId: string
  toPoleId: string
  cableType: string
  lengthMeters: number
}

export type NetworkProject = {
  schemaVersion: 1
  id: string
  name: string
  utility: 'CELESC'
  createdAt: string
  updatedAt: string
  poles: Pole[]
  segments: NetworkSegment[]
}

const createId = () => {
  if (typeof crypto.randomUUID === 'function') return crypto.randomUUID()
  return `rkz-${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`
}

export const createEmptyProject = (name = 'Novo projeto'): NetworkProject => {
  const now = new Date().toISOString()
  return {
    schemaVersion: 1,
    id: createId(),
    name,
    utility: 'CELESC',
    createdAt: now,
    updatedAt: now,
    poles: [],
    segments: [],
  }
}
