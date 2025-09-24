"use client"

import { useState, useEffect } from "react"
import { useParams, useRouter } from "next/navigation"
import { type Patient, getFromLocalStorage, saveToLocalStorage } from "@/lib/mock-data"
import ProtectedRoute from "@/components/protected-route"
import NavigationHeader from "@/components/navigation-header"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Slider } from "@/components/ui/slider"
import { Checkbox } from "@/components/ui/checkbox"
import { Badge } from "@/components/ui/badge"
import { ArrowLeft, Save, Calendar, TrendingUp, AlertCircle } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import Link from "next/link"

interface ProgressUpdate {
  symptoms: string[]
  symptom_severity: Record<string, number>
  overall_improvement: number
  notes: string
  next_appointment_date: string
  next_appointment_time: string
  recommendations: string[]
}

const commonSymptoms = [
  "Headache",
  "Fatigue",
  "Digestive issues",
  "Sleep problems",
  "Anxiety",
  "Joint pain",
  "Skin problems",
  "Breathing issues",
  "Mood changes",
  "Appetite changes",
]

export default function CheckupPage() {
  const params = useParams()
  const router = useRouter()
  const { toast } = useToast()

  const [patient, setPatient] = useState<Patient | null>(null)
  const [progressUpdate, setProgressUpdate] = useState<ProgressUpdate>({
    symptoms: [],
    symptom_severity: {},
    overall_improvement: 50,
    notes: "",
    next_appointment_date: "",
    next_appointment_time: "",
    recommendations: [],
  })
  const [isSubmitting, setIsSubmitting] = useState(false)

  useEffect(() => {
    const patients = getFromLocalStorage("ayur_patients") || []
    const foundPatient = patients.find((p: Patient) => p.id === params.id)
    setPatient(foundPatient || null)

    // Set default next appointment to 2 weeks from now
    const nextWeek = new Date()
    nextWeek.setDate(nextWeek.getDate() + 14)
    setProgressUpdate((prev) => ({
      ...prev,
      next_appointment_date: nextWeek.toISOString().split("T")[0],
      next_appointment_time: "10:00",
    }))
  }, [params.id])

  const toggleSymptom = (symptom: string) => {
    const updatedSymptoms = progressUpdate.symptoms.includes(symptom)
      ? progressUpdate.symptoms.filter((s) => s !== symptom)
      : [...progressUpdate.symptoms, symptom]

    setProgressUpdate((prev) => ({
      ...prev,
      symptoms: updatedSymptoms,
      symptom_severity: updatedSymptoms.includes(symptom)
        ? { ...prev.symptom_severity, [symptom]: 5 }
        : { ...prev.symptom_severity, [symptom]: undefined },
    }))
  }

  const updateSymptomSeverity = (symptom: string, severity: number) => {
    setProgressUpdate((prev) => ({
      ...prev,
      symptom_severity: { ...prev.symptom_severity, [symptom]: severity },
    }))
  }

  const addRecommendation = () => {
    setProgressUpdate((prev) => ({
      ...prev,
      recommendations: [...prev.recommendations, ""],
    }))
  }

  const updateRecommendation = (index: number, value: string) => {
    const updated = [...progressUpdate.recommendations]
    updated[index] = value
    setProgressUpdate((prev) => ({ ...prev, recommendations: updated }))
  }

  const removeRecommendation = (index: number) => {
    setProgressUpdate((prev) => ({
      ...prev,
      recommendations: prev.recommendations.filter((_, i) => i !== index),
    }))
  }

  const calculateProgressScore = () => {
    // Simple algorithm: base score + improvement factor - symptom severity factor
    const baseScore = 30
    const improvementFactor = (progressUpdate.overall_improvement / 100) * 50
    const symptomCount = progressUpdate.symptoms.length
    const avgSeverity =
      symptomCount > 0
        ? progressUpdate.symptoms.reduce((sum, symptom) => sum + (progressUpdate.symptom_severity[symptom] || 5), 0) /
          symptomCount
        : 0
    const symptomPenalty = symptomCount > 0 ? (symptomCount * avgSeverity) / 2 : 0

    return Math.max(0, Math.min(100, Math.round(baseScore + improvementFactor - symptomPenalty)))
  }

  const handleSubmit = async () => {
    if (!patient) return

    setIsSubmitting(true)

    try {
      const progressScore = calculateProgressScore()

      // Create new progress entry
      const newProgressEntry = {
        date: new Date().toISOString().split("T")[0],
        score: progressScore,
        symptoms: progressUpdate.symptoms,
        notes: progressUpdate.notes,
      }

      // Create new appointment if scheduled
      const newAppointment = progressUpdate.next_appointment_date
        ? {
            id: `apt_${Date.now()}`,
            date: progressUpdate.next_appointment_date,
            time: progressUpdate.next_appointment_time,
            status: "scheduled" as const,
            type: "follow-up" as const,
            notes: "Follow-up consultation",
          }
        : null

      // Update patient data
      const patients = getFromLocalStorage("ayur_patients") || []
      const updatedPatients = patients.map((p: Patient) => {
        if (p.id === patient.id) {
          return {
            ...p,
            progress: [...p.progress, newProgressEntry],
            appointments: newAppointment ? [...p.appointments, newAppointment] : p.appointments,
          }
        }
        return p
      })

      saveToLocalStorage("ayur_patients", updatedPatients)

      toast({
        title: "Checkup completed",
        description: `Progress updated for ${patient.name}. Score: ${progressScore}%`,
      })

      router.push(`/doctor/patient/${patient.id}`)
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to save checkup data. Please try again.",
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
          <NavigationHeader title="Patient Checkup" subtitle="Loading patient information..." />
          <div className="container mx-auto px-4 py-8">
            <div className="text-center">
              <p className="text-muted-foreground">Patient not found or loading...</p>
            </div>
          </div>
        </div>
      </ProtectedRoute>
    )
  }

  const currentProgressScore = calculateProgressScore()

  return (
    <ProtectedRoute requiredRole="doctor">
      <div className="min-h-screen bg-background">
        <NavigationHeader title={`Checkup - ${patient.name}`} subtitle="Update patient progress" />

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
                      Age {patient.age} • {patient.vikriti} • Last visit:{" "}
                      {patient.progress.length > 0 ? patient.progress[patient.progress.length - 1].date : "First visit"}
                    </p>
                  </div>
                  <div className="text-right">
                    <div className="text-2xl font-bold text-primary">{currentProgressScore}%</div>
                    <p className="text-sm text-muted-foreground">Calculated progress</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Overall Improvement Assessment */}
            <Card className="mb-6">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="h-5 w-5" />
                  Overall Improvement Assessment
                </CardTitle>
                <CardDescription>Rate the patient's overall improvement since last visit</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label>Overall Improvement: {progressUpdate.overall_improvement}%</Label>
                    <Slider
                      value={[progressUpdate.overall_improvement]}
                      onValueChange={(value) =>
                        setProgressUpdate((prev) => ({ ...prev, overall_improvement: value[0] }))
                      }
                      max={100}
                      min={0}
                      step={5}
                      className="w-full"
                    />
                    <div className="flex justify-between text-xs text-muted-foreground">
                      <span>Much Worse</span>
                      <span>No Change</span>
                      <span>Much Better</span>
                    </div>
                  </div>

                  <div className="bg-muted/50 p-4 rounded-lg">
                    <div className="flex items-center gap-2 mb-2">
                      <TrendingUp className="h-4 w-4 text-primary" />
                      <span className="font-medium">Calculated Progress Score: {currentProgressScore}%</span>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      Based on overall improvement, symptom count, and severity levels
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Symptom Assessment */}
            <Card className="mb-6">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <AlertCircle className="h-5 w-5" />
                  Current Symptoms
                </CardTitle>
                <CardDescription>Select current symptoms and rate their severity</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                    {commonSymptoms.map((symptom) => (
                      <div key={symptom} className="flex items-center space-x-2">
                        <Checkbox
                          id={symptom}
                          checked={progressUpdate.symptoms.includes(symptom)}
                          onCheckedChange={() => toggleSymptom(symptom)}
                        />
                        <Label htmlFor={symptom} className="text-sm">
                          {symptom}
                        </Label>
                      </div>
                    ))}
                  </div>

                  {progressUpdate.symptoms.length > 0 && (
                    <div className="space-y-4 mt-6">
                      <h4 className="font-medium">Symptom Severity (1 = Mild, 10 = Severe)</h4>
                      {progressUpdate.symptoms.map((symptom) => (
                        <div key={symptom} className="space-y-2">
                          <div className="flex items-center justify-between">
                            <Label>{symptom}</Label>
                            <Badge variant="outline">{progressUpdate.symptom_severity[symptom] || 5}/10</Badge>
                          </div>
                          <Slider
                            value={[progressUpdate.symptom_severity[symptom] || 5]}
                            onValueChange={(value) => updateSymptomSeverity(symptom, value[0])}
                            max={10}
                            min={1}
                            step={1}
                            className="w-full"
                          />
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Clinical Notes */}
            <Card className="mb-6">
              <CardHeader>
                <CardTitle>Clinical Notes</CardTitle>
                <CardDescription>Observations, changes, and clinical findings</CardDescription>
              </CardHeader>
              <CardContent>
                <Textarea
                  value={progressUpdate.notes}
                  onChange={(e) => setProgressUpdate((prev) => ({ ...prev, notes: e.target.value }))}
                  placeholder="Record your clinical observations, patient feedback, treatment response, and any notable changes..."
                  rows={4}
                />
              </CardContent>
            </Card>

            {/* Recommendations */}
            <Card className="mb-6">
              <CardHeader>
                <CardTitle>Treatment Recommendations</CardTitle>
                <CardDescription>Adjustments to treatment plan and lifestyle recommendations</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {progressUpdate.recommendations.map((recommendation, index) => (
                  <div key={index} className="flex gap-2">
                    <Input
                      value={recommendation}
                      onChange={(e) => updateRecommendation(index, e.target.value)}
                      placeholder="e.g., Continue current medication for 2 more weeks"
                      className="flex-1"
                    />
                    <Button variant="ghost" size="sm" onClick={() => removeRecommendation(index)}>
                      ×
                    </Button>
                  </div>
                ))}

                <Button variant="outline" onClick={addRecommendation}>
                  Add Recommendation
                </Button>
              </CardContent>
            </Card>

            {/* Next Appointment */}
            <Card className="mb-6">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Calendar className="h-5 w-5" />
                  Schedule Next Appointment
                </CardTitle>
                <CardDescription>Set follow-up appointment (optional)</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="next_date">Date</Label>
                    <Input
                      id="next_date"
                      type="date"
                      value={progressUpdate.next_appointment_date}
                      onChange={(e) =>
                        setProgressUpdate((prev) => ({ ...prev, next_appointment_date: e.target.value }))
                      }
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="next_time">Time</Label>
                    <Input
                      id="next_time"
                      type="time"
                      value={progressUpdate.next_appointment_time}
                      onChange={(e) =>
                        setProgressUpdate((prev) => ({ ...prev, next_appointment_time: e.target.value }))
                      }
                    />
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Action Buttons */}
            <div className="flex justify-between">
              <Link href={`/doctor/patient/${patient.id}`}>
                <Button variant="outline">Cancel</Button>
              </Link>

              <Button onClick={handleSubmit} disabled={isSubmitting}>
                <Save className="h-4 w-4 mr-2" />
                {isSubmitting ? "Saving..." : "Complete Checkup"}
              </Button>
            </div>
          </div>
        </div>
      </div>
    </ProtectedRoute>
  )
}
