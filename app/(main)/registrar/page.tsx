'use client'

import { useState, useEffect, useRef } from 'react'
import { collection, addDoc, getDocs, query, orderBy, limit } from 'firebase/firestore'
import { db, isFirebaseConfigured } from '@/lib/firebase'
import { useAuth } from '@/contexts/auth-context'
import { useSpecies } from '@/hooks/use-species'
import { MapWrapper } from '@/components/map-wrapper'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { MapPin, Camera, Upload, Locate, TreeDeciduous, CheckCircle, AlertCircle } from 'lucide-react'
import { toast } from 'sonner'
import { TreeRecord } from '@/types'
import Link from 'next/link'

// Upload image to Cloudinary
async function uploadToCloudinary(file: File): Promise<string> {
  const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME
  const uploadPreset = process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET

  if (!cloudName || !uploadPreset) {
    throw new Error('Cloudinary não configurado')
  }

  const formData = new FormData()
  formData.append('file', file)
  formData.append('upload_preset', uploadPreset)

  const response = await fetch(
    `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
    {
      method: 'POST',
      body: formData,
    }
  )

  if (!response.ok) {
    throw new Error('Erro ao fazer upload da imagem')
  }

  const data = await response.json()
  return data.secure_url
}

export default function RegistrarPage() {
  const { user, loading: authLoading, isConfigured } = useAuth()
  const { species, loading: speciesLoading } = useSpecies()
  const [trees, setTrees] = useState<TreeRecord[]>([])
  const [loadingTrees, setLoadingTrees] = useState(true)
  
  // Form state
  const [selectedSpecies, setSelectedSpecies] = useState<string>('')
  const [selectedLocation, setSelectedLocation] = useState<{ lat: number; lng: number } | null>(null)
  const [image, setImage] = useState<File | null>(null)
  const [imagePreview, setImagePreview] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [success, setSuccess] = useState(false)
  
  const fileInputRef = useRef<HTMLInputElement>(null)

  // Fetch existing trees
  useEffect(() => {
    async function fetchTrees() {
      if (!isFirebaseConfigured || !db) {
        // Demo data if Firebase is not configured
        setTrees([
          {
            id: '1',
            userId: 'demo',
            especie: 'Lagerstroemia indica',
            especieId: 1,
            nomePopular: 'Resedá',
            imageUrl: '',
            latitude: -10.1689,
            longitude: -48.3317,
            data: new Date(),
          },
          {
            id: '2',
            userId: 'demo',
            especie: 'Cassia fistula',
            especieId: 2,
            nomePopular: 'Chuva-de-ouro',
            imageUrl: '',
            latitude: -10.1750,
            longitude: -48.3380,
            data: new Date(),
          },
        ])
        setLoadingTrees(false)
        return
      }

      try {
        const q = query(collection(db, 'treeRecords'), orderBy('data', 'desc'), limit(100))
        const snapshot = await getDocs(q)
        const treesData = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
          data: doc.data().data?.toDate() || new Date(),
        })) as TreeRecord[]
        setTrees(treesData)
      } catch (error) {
        console.error('Error fetching trees:', error)
        setTrees([])
      } finally {
        setLoadingTrees(false)
      }
    }

    fetchTrees()
  }, [])

  // Get current location
  const getCurrentLocation = () => {
    if ('geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setSelectedLocation({
            lat: position.coords.latitude,
            lng: position.coords.longitude,
          })
          toast.success('Localização capturada!')
        },
        (error) => {
          console.error('Error getting location:', error)
          toast.error('Não foi possível obter sua localização')
        }
      )
    } else {
      toast.error('Geolocalização não suportada')
    }
  }

  // Handle image selection
  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      setImage(file)
      const reader = new FileReader()
      reader.onloadend = () => {
        setImagePreview(reader.result as string)
      }
      reader.readAsDataURL(file)
    }
  }

  // Handle form submission
  const handleSubmit = async () => {
    if (!user) {
      toast.error('Faça login para registrar uma árvore')
      return
    }

    if (!selectedSpecies) {
      toast.error('Selecione uma espécie')
      return
    }

    if (!selectedLocation) {
      toast.error('Selecione a localização no mapa')
      return
    }

    if (!isFirebaseConfigured || !db) {
      toast.error('Firebase não configurado')
      return
    }

    setSubmitting(true)

    try {
      let imageUrl = ''

      // Upload image to Cloudinary if provided
      if (image) {
        try {
          imageUrl = await uploadToCloudinary(image)
        } catch (error) {
          console.error('Error uploading image:', error)
          toast.error('Erro ao enviar imagem. O registro será feito sem foto.')
        }
      }

      const speciesData = species.find((s) => s.id.toString() === selectedSpecies)

      // Create tree record in Firestore
      const treeRecord = {
        userId: user.uid,
        especie: speciesData?.nomeCientifico || '',
        especieId: parseInt(selectedSpecies),
        nomePopular: speciesData?.nomePopular || '',
        imageUrl,
        latitude: selectedLocation.lat,
        longitude: selectedLocation.lng,
        data: new Date(),
      }

      await addDoc(collection(db, 'treeRecords'), treeRecord)

      setSuccess(true)
      toast.success('Árvore registrada com sucesso!')

      // Reset form after delay
      setTimeout(() => {
        setSelectedSpecies('')
        setSelectedLocation(null)
        setImage(null)
        setImagePreview(null)
        setSuccess(false)
        // Refresh trees
        setTrees((prev) => [{ ...treeRecord, id: Date.now().toString() } as TreeRecord, ...prev])
      }, 2000)
    } catch (error) {
      console.error('Error registering tree:', error)
      toast.error('Erro ao registrar árvore. Tente novamente.')
    } finally {
      setSubmitting(false)
    }
  }

  if (authLoading || speciesLoading || loadingTrees) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <TreeDeciduous className="w-12 h-12 text-primary animate-pulse" />
          <p className="text-muted-foreground">Carregando...</p>
        </div>
      </div>
    )
  }

  if (success) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <Card className="w-full max-w-md text-center">
          <CardContent className="p-8">
            <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
              <CheckCircle className="w-8 h-8 text-primary" />
            </div>
            <h2 className="text-xl font-semibold mb-2">Árvore Registrada!</h2>
            <p className="text-muted-foreground">
              Obrigado por contribuir com a arborização de Palmas.
            </p>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <main className="min-h-screen">
      {/* Header */}
      <header className="bg-primary text-primary-foreground">
        <div className="max-w-lg mx-auto px-4 py-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-primary-foreground/20 rounded-full flex items-center justify-center">
              <MapPin className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-xl font-bold">Registrar Árvore</h1>
              <p className="text-primary-foreground/80 text-sm">Marque no mapa sua contribuição</p>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-lg mx-auto px-4 py-6 space-y-6">
        {/* Auth check */}
        {!user && (
          <Card className="border-accent bg-accent/10">
            <CardContent className="p-4 flex items-center gap-3">
              <AlertCircle className="w-5 h-5 text-accent" />
              <div className="flex-1">
                <p className="text-sm font-medium">Faça login para registrar árvores</p>
                <p className="text-xs text-muted-foreground">Você poderá ver suas contribuições no perfil</p>
              </div>
              <Link href="/login">
                <Button size="sm">Entrar</Button>
              </Link>
            </CardContent>
          </Card>
        )}

        {/* Map */}
        <Card className="border-border/50 shadow-sm overflow-hidden">
          <CardHeader className="pb-2">
            <CardTitle className="text-lg">Árvores Registradas</CardTitle>
            <CardDescription>
              Clique no mapa para selecionar o local de plantio
            </CardDescription>
          </CardHeader>
          <CardContent className="p-0">
            <div className="h-72">
              <MapWrapper
                trees={trees}
                selectionMode={!!user}
                onLocationSelect={(lat, lng) => setSelectedLocation({ lat, lng })}
                selectedLocation={selectedLocation}
              />
            </div>
          </CardContent>
        </Card>

        {/* Registration Form */}
        {user && (
          <Card className="border-border/50 shadow-sm">
            <CardHeader>
              <CardTitle className="text-lg">Dados do Plantio</CardTitle>
              <CardDescription>
                Preencha as informações da árvore plantada
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Location */}
              <div className="space-y-2">
                <Label>Localização</Label>
                <div className="flex gap-2">
                  <div className="flex-1 bg-secondary rounded-lg px-3 py-2 text-sm">
                    {selectedLocation ? (
                      <span className="text-foreground">
                        {selectedLocation.lat.toFixed(6)}, {selectedLocation.lng.toFixed(6)}
                      </span>
                    ) : (
                      <span className="text-muted-foreground">Clique no mapa ou use GPS</span>
                    )}
                  </div>
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={getCurrentLocation}
                    title="Usar localização atual"
                  >
                    <Locate className="w-4 h-4" />
                  </Button>
                </div>
              </div>

              {/* Species */}
              <div className="space-y-2">
                <Label>Espécie plantada</Label>
                <Select value={selectedSpecies} onValueChange={setSelectedSpecies}>
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione uma espécie" />
                  </SelectTrigger>
                  <SelectContent>
                    {species.map((sp) => (
                      <SelectItem key={sp.id} value={sp.id.toString()}>
                        {sp.nomePopular} ({sp.nomeCientifico})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Photo */}
              <div className="space-y-2">
                <Label>Foto da árvore (opcional)</Label>
                <input
                  type="file"
                  accept="image/*"
                  capture="environment"
                  onChange={handleImageChange}
                  ref={fileInputRef}
                  className="hidden"
                />
                
                {imagePreview ? (
                  <div className="relative">
                    <img
                      src={imagePreview}
                      alt="Preview"
                      className="w-full h-40 object-cover rounded-lg"
                    />
                    <Button
                      variant="secondary"
                      size="sm"
                      className="absolute bottom-2 right-2"
                      onClick={() => fileInputRef.current?.click()}
                    >
                      Trocar foto
                    </Button>
                  </div>
                ) : (
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      className="flex-1"
                      onClick={() => fileInputRef.current?.click()}
                    >
                      <Camera className="w-4 h-4 mr-2" />
                      Tirar foto
                    </Button>
                    <Button
                      variant="outline"
                      className="flex-1"
                      onClick={() => fileInputRef.current?.click()}
                    >
                      <Upload className="w-4 h-4 mr-2" />
                      Enviar
                    </Button>
                  </div>
                )}
              </div>

              {/* Submit */}
              <Button
                className="w-full"
                size="lg"
                onClick={handleSubmit}
                disabled={submitting || !selectedSpecies || !selectedLocation}
              >
                {submitting ? 'Registrando...' : 'Registrar Árvore'}
              </Button>
            </CardContent>
          </Card>
        )}
      </div>
    </main>
  )
}
