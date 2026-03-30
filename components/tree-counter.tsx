'use client'

import { useEffect, useState } from 'react'
import { collection, getCountFromServer } from 'firebase/firestore'
import { db } from '@/lib/firebase'
import { TreeDeciduous } from 'lucide-react'

export function TreeCounter() {
  const [count, setCount] = useState<number>(0)
  const [loading, setLoading] = useState(true)
  const [displayCount, setDisplayCount] = useState(0)

  useEffect(() => {
    async function fetchCount() {
      try {
        const coll = collection(db, 'treeRecords')
        const snapshot = await getCountFromServer(coll)
        setCount(snapshot.data().count)
      } catch (error) {
        console.error('Error fetching tree count:', error)
        // Demo count if Firebase is not configured
        setCount(127)
      } finally {
        setLoading(false)
      }
    }

    fetchCount()
  }, [])

  // Animate count
  useEffect(() => {
    if (loading) return

    const duration = 1500
    const steps = 30
    const increment = count / steps
    let current = 0

    const timer = setInterval(() => {
      current += increment
      if (current >= count) {
        setDisplayCount(count)
        clearInterval(timer)
      } else {
        setDisplayCount(Math.floor(current))
      }
    }, duration / steps)

    return () => clearInterval(timer)
  }, [count, loading])

  return (
    <div className="flex flex-col items-center gap-2">
      <div className="flex items-center gap-3 bg-card rounded-2xl px-6 py-4 shadow-md border border-border/50">
        <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center">
          <TreeDeciduous className="w-6 h-6 text-primary" />
        </div>
        <div>
          <p className="text-3xl font-bold text-foreground">
            {loading ? '...' : displayCount.toLocaleString('pt-BR')}
          </p>
          <p className="text-sm text-muted-foreground">árvores registradas</p>
        </div>
      </div>
    </div>
  )
}
