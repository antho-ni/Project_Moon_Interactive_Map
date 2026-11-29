export interface District {
  id: number
  district: string
  wing: string
  status: string
  canto: string
  spoilerLevel: number
  singularity: string
  factions: string[]
  summary: string
  advisory: string
  lcbStopOrder: number | null
  cx: number
  cy: number
  ring: string
  angle: number
}

export interface DistrictImage {
  url: string
  caption: string
}

export interface DistrictLore {
  id: number
  district: string
  wing: string
  letter: string
  quarter: string
  spoilerLevel: number
  overview: string
  nestDescription: string
  backstreetsDescription: string
  singularity: string
  factions: string[]
  lcbAppearance: string
  advisory: string
  keyDetails: {
    ring: string
    notable: string
    hazardLevel: string
  }
  images?: DistrictImage[]
  sinners?: SinnerAffiliation[]
}

export interface SinnerAffiliation {
  id: number
  name: string
  affiliation?: string
}
