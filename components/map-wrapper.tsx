'use client'

import dynamic from 'next/dynamic'
import { TreeRecord } from '@/types'
import { Skeleton } from '@/components/ui/skeleton'

const Map = dynamic(() => import('./map').then((mod) => mod.Map), {
  ssr: false,
  loading: () => (
    <div className="h-full w-full flex items-center justify-center bg-secondary/50 rounded-lg">
      <Skeleton className="w-full h-full" />
    </div>
  ),
})

interface MapWrapperProps {
  trees: TreeRecord[]
  center?: [number, number]
  zoom?: number
  onLocationSelect?: (lat: number, lng: number) => void
  selectionMode?: boolean
  selectedLocation?: { lat: number; lng: number } | null
}

export function MapWrapper(props: MapWrapperProps) {
  return <Map {...props} />
}
