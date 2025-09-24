"use client"

import { useState, useEffect } from "react"
import { useParams, useRouter } from "next/navigation"
import { type Patient, type Medicine, type Therapy, getFromLocalStorage, saveToLocalStorage } from "@/lib/mock-data"
import ProtectedRoute from "@/components/protected-route"
import NavigationHeader from "@/components/navigation-header"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { ArrowLeft, Plus, Trash2, Save, Send, Pill, Activity, Apple } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import Link from "next/link"

interface PrescriptionItem {
  id: string
  type: "medicine" | "therapy" | "diet"
  name: string
  dosage?: string
  duration?: string
  notes: string
  start_date: string
  end_date: string
}

export default function PrescribePage() {
  const params = useParams()
  const router = useRouter()
  const { toast } = useToast()

  const [patient, setPatient] = useState<Patient | null>(null)
  const [medicines, setMedicines] = useState<Medicine[]>([])
  const [therapies, setTherapies] = useState<Therapy[]>([])
  const [prescriptionItems, setPrescriptionItems] = useState<PrescriptionItem[]>([])
  const [dietRecommendations, setDietRecommendations] = useState<string[]>([])
  const [lifestyleAdjustments, setLifestyleAdjustments] = useState<string[]>([])
  const [isSubmitting, setIsSubmitting] = useState(false)

  useEffect(() => {
    const patients = getFromLocalStorage("ayur_patients") || []
    const foundPatient = patients.find((p: Patient) => p.id === params.id)
    setPatient(foundPatient || null)

    const loadedMedicines = getFromLocalStorage("ayur_medicines") || []
    setMedicines(loadedMedicines)

    const loadedTherapies = getFromLocalStorage("ayur_therapies") || []
    setTherapies(loadedTherapies)
  }, [params.id])

  const addPrescriptionItem = (type: "medicine" | "therapy" | "diet") => {
    const newItem: PrescriptionItem = {
      id: `item_${Date.now()}`,
      type,
      name: "",
      dosage: "",
      duration: "",
      notes: "",
      start_date: new Date().toISOString().split("T")[0],
      end_date: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split("T")[0], // 30 days from now
    }
    setPrescriptionItems([...prescriptionItems, newItem])
  }

  const updatePrescriptionItem = (id: string, field: keyof PrescriptionItem, value: string) => {
    setPrescriptionItems(prescriptionItems.map((item) => (item.id === id ? { ...item, [field]: value } : item)))
  }

  const removePrescriptionItem = (id: string) => {
    setPrescriptionItems(prescriptionItems.filter((item) => item.id !== id))
  }

  const addDietRecommendation = () => {
    setDietRecommendations([...dietRecommendations, ""])
  }

  const updateDietRecommendation = (index: number, value: string) => {
    const updated = [...dietRecommendations]
    updated[index] = value
    setDietRecommendations(updated)
  }

  const removeDietRecommendation = (index: number) => {
    setDietRecommendations(dietRecommendations.filter((_, i) => i !== index))
  }

  const addLifestyleAdjustment = () => {
    setLifestyleAdjustments([...lifestyleAdjustments, ""])
  }

  const updateLifestyleAdjustment = (index: number, value: string) => {
    const updated = [...lifestyleAdjustments]
    updated[index] = value
    setLifestyleAdjustments(updated)
  }

  const removeLifestyleAdjustment = (index: number) => {
    setLifestyleAdjustments(lifestyleAdjustments.filter((_, i) => i !== index))
  }

  const handleSubmit = async (sendToPatient = false) => {
    if (!patient) return

    setIsSubmitting(true)

    try {
      // Convert prescription items to the format expected by the patient data
      const newPrescriptions = prescriptionItems
        .filter((item) => item.name.trim() !== "")
        .map((item) => ({
          id: `rx_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
          type: item.type === "medicine" ? (item.name.includes("Kwath") ? "Kwath" : "Churna") : "Tablet",
          name: item.name,
          dosage: item.dosage || "As directed",
          notes: item.notes,
          start_date: item.start_date,
          end_date: item.end_date,
          taken: false,
        }))

      // Update patient data
      const patients = getFromLocalStorage("ayur_patients") || []
      const updatedPatients = patients.map((p: Patient) => {
        if (p.id === patient.id) {
          return {
            ...p,
            prescriptions: [...p.prescriptions, ...newPrescriptions],
          }
        }
        return p
      })

      saveToLocalStorage("ayur_patients", updatedPatients)

      toast({
        title: sendToPatient ? "Prescription sent to patient" : "Prescription saved",
        description: `${newPrescriptions.length} prescription items ${sendToPatient ? "sent" : "saved"} successfully.`,
      })

      router.push(`/doctor/patient/${patient.id}`)
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to save prescription. Please try again.",
        variant: "destructive",
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  if (!patient) {
    return (
      <ProtectedRoute requiredRole="doctor">
        <div className="min-h-screen bg-background">
          <NavigationHeader title="Create Prescription" subtitle="Loading patient information..." />
          <div className="container mx-auto px-4 py-8">
            <div className="text-center">
              <p className="text-muted-foreground">Patient not found or loading...</p>
            </div>
          </div>
        </div>
      </ProtectedRoute>
    )
  }

  return (
    <ProtectedRoute requiredRole="doctor">
      <div className="min-h-screen bg-background">
        <NavigationHeader title={`Prescription for ${patient.name}`} subtitle="Create treatment plan" />

        <div className="container mx-auto px-4 py-8">
          <div className="max-w-4xl mx-auto">
            {/* Back Button */}
            <Link
              href={`/doctor/patient/${patient.id}`}
              className="inline-flex items-center gap-2 text-primary hover:text-primary/80 mb-6"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to Patient Profile
            </Link>

            {/* Patient Summary */}
            <Card className="mb-6">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-semibold">{patient.name}</h3>
                    <p className="text-sm text-muted-foreground">
                      Age {patient.age} • {patient.vikriti} • {patient.diagnosis}
                    </p>
                  </div>
                  <div className="text-right text-sm text-muted-foreground">
                    <p>
                      Dosha Scores: V:{patient.dosha_scores.vata} P:{patient.dosha_scores.pitta} K:
                      {patient.dosha_scores.kapha}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Medicines & Therapies */}
            <Card className="mb-6">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Pill className="h-5 w-5" />
                  Medicines & Therapies
                </CardTitle>
                <CardDescription>Add herbal medicines, treatments, and therapies</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {prescriptionItems.map((item) => (
                  <div key={item.id} className="border rounded-lg p-4 space-y-4">
                    <div className="flex items-center justify-between">
                      <Badge variant="outline" className="capitalize">
                        {item.type}
                      </Badge>
                      <Button variant="ghost" size="sm" onClick={() => removePrescriptionItem(item.id)}>
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label>Medicine/Therapy Name</Label>
                        {item.type === "medicine" ? (
                          <Select
                            value={item.name}
                            onValueChange={(value) => updatePrescriptionItem(item.id, "name", value)}
                          >
                            <SelectTrigger>
                              <SelectValue placeholder="Select medicine" />
                            </SelectTrigger>
                            <SelectContent>
                              {medicines.map((medicine) => (
                                <SelectItem key={medicine.id} value={medicine.name}>
                                  {medicine.name} ({medicine.form})
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        ) : item.type === "therapy" ? (
                          <Select
                            value={item.name}
                            onValueChange={(value) => updatePrescriptionItem(item.id, "name", value)}
                          >
                            <SelectTrigger>
                              <SelectValue placeholder="Select therapy" />
                            </SelectTrigger>
                            <SelectContent>
                              {therapies.map((therapy) => (
                                <SelectItem key={therapy.id} value={therapy.name}>
                                  {therapy.name}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        ) : (
                          <Input
                            value={item.name}
                            onChange={(e) => updatePrescriptionItem(item.id, "name", e.target.value)}
                            placeholder="Enter diet recommendation"
                          />
                        )}
                      </div>

                      <div className="space-y-2">
                        <Label>Dosage/Frequency</Label>
                        <Input
                          value={item.dosage}
                          onChange={(e) => updatePrescriptionItem(item.id, "dosage", e.target.value)}
                          placeholder="e.g., 30ml twice daily"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label>Start Date</Label>
                        <Input
                          type="date"
                          value={item.start_date}
                          onChange={(e) => updatePrescriptionItem(item.id, "start_date", e.target.value)}
                        />
                      </div>

                      <div className="space-y-2">
                        <Label>End Date</Label>
                        <Input
                          type="date"
                          value={item.end_date}
                          onChange={(e) => updatePrescriptionItem(item.id, "end_date", e.target.value)}
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label>Instructions & Notes</Label>
                      <Textarea
                        value={item.notes}
                        onChange={(e) => updatePrescriptionItem(item.id, "notes", e.target.value)}
                        placeholder="Special instructions, timing, precautions..."
                        rows={2}
                      />
                    </div>
                  </div>
                ))}

                <div className="flex gap-2">
                  <Button variant="outline" onClick={() => addPrescriptionItem("medicine")}>
                    <Plus className="h-4 w-4 mr-2" />
                    Add Medicine
                  </Button>
                  <Button variant="outline" onClick={() => addPrescriptionItem("therapy")}>
                    <Plus className="h-4 w-4 mr-2" />
                    Add Therapy
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Dietary Recommendations */}
            <Card className="mb-6">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Apple className="h-5 w-5" />
                  Dietary Recommendations
                </CardTitle>
                <CardDescription>Pathya (beneficial) and Apathya (avoid) foods</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {dietRecommendations.map((recommendation, index) => (
                  <div key={index} className="flex gap-2">
                    <Input
                      value={recommendation}
                      onChange={(e) => updateDietRecommendation(index, e.target.value)}
                      placeholder="e.g., Include warm, cooked foods in diet"
                      className="flex-1"
                    />
                    <Button variant="ghost" size="sm" onClick={() => removeDietRecommendation(index)}>
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                ))}

                <Button variant="outline" onClick={addDietRecommendation}>
                  <Plus className="h-4 w-4 mr-2" />
                  Add Diet Recommendation
                </Button>
              </CardContent>
            </Card>

            {/* Lifestyle Adjustments */}
            <Card className="mb-6">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Activity className="h-5 w-5" />
                  Lifestyle Adjustments
                </CardTitle>
                <CardDescription>Yoga, Pranayama, daily routine recommendations</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {lifestyleAdjustments.map((adjustment, index) => (
                  <div key={index} className="flex gap-2">
                    <Input
                      value={adjustment}
                      onChange={(e) => updateLifestyleAdjustment(index, e.target.value)}
                      placeholder="e.g., Practice Anulom Vilom pranayama for 10 minutes daily"
                      className="flex-1"
                    />
                    <Button variant="ghost" size="sm" onClick={() => removeLifestyleAdjustment(index)}>
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                ))}

                <Button variant="outline" onClick={addLifestyleAdjustment}>
                  <Plus className="h-4 w-4 mr-2" />
                  Add Lifestyle Adjustment
                </Button>
              </CardContent>
            </Card>

            {/* Action Buttons */}
            <div className="flex justify-between">
              <Link href={`/doctor/patient/${patient.id}`}>
                <Button variant="outline">Cancel</Button>
              </Link>

              <div className="flex gap-2">
                <Button variant="outline" onClick={() => handleSubmit(false)} disabled={isSubmitting}>
                  <Save className="h-4 w-4 mr-2" />
                  Save Draft
                </Button>
                <Button onClick={() => handleSubmit(true)} disabled={isSubmitting}>
                  <Send className="h-4 w-4 mr-2" />
                  {isSubmitting ? "Sending..." : "Send to Patient"}
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </ProtectedRoute>
  )
}
