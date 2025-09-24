"use client"

import { useState, useEffect } from "react"
import { useAuth } from "@/lib/auth-context"
import { type Patient, getFromLocalStorage, saveToLocalStorage } from "@/lib/mock-data"
import ProtectedRoute from "@/components/protected-route"
import NavigationHeader from "@/components/navigation-header"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Slider } from "@/components/ui/slider"
import { Checkbox } from "@/components/ui/checkbox"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { TrendingUp, Save, AlertCircle } from "lucide-react"
import { useToast } from "@/hooks/use-toast"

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

export default function PatientProgressPage() {
  const { user } = useAuth()
  const { toast } = useToast()
  const [patientData, setPatientData] = useState<Patient | null>(null)
  const [symptoms, setSymptoms] = useState<string[]>([])
  const [symptomSeverity, setSymptomSeverity] = useState<Record<string, number>>({})
  const [wellnessScore, setWellnessScore] = useState(50)
  const [notes, setNotes] = useState("")
  const [isSubmitting, setIsSubmitting] = useState(false)

  useEffect(() => {
    if (user) {
      const patients = getFromLocalStorage("ayur_patients") || []
      const currentPatient = patients.find((p: Patient) => p.id === user.id)
      setPatientData(currentPatient || null)
    }
  }, [user])

  const toggleSymptom = (symptom: string) => {
    const updatedSymptoms = symptoms.includes(symptom) ? symptoms.filter((s) => s !== symptom) : [...symptoms, symptom]

    setSymptoms(updatedSymptoms)
    if (updatedSymptoms.includes(symptom) && !symptomSeverity[symptom]) {
      setSymptomSeverity((prev) => ({ ...prev, [symptom]: 5 }))
    }
  }

  const updateSymptomSeverity = (symptom: string, severity: number) => {
    setSymptomSeverity((prev) => ({ ...prev, [symptom]: severity }))
  }

  const handleSubmit = async () => {
    if (!patientData) return

    setIsSubmitting(true)

    try {
      // Calculate progress score based on wellness score and symptoms
      const symptomPenalty =
        symptoms.length > 0
          ? (symptoms.reduce((sum, symptom) => sum + (symptomSeverity[symptom] || 5), 0) / symptoms.length / 10) * 20
          : 0
      const progressScore = Math.max(0, Math.min(100, wellnessScore - symptomPenalty))

      const newProgressEntry = {
        date: new Date().toISOString().split("T")[0],
        score: Math.round(progressScore),
        symptoms,
        notes,
      }

      // Update patient data
      const patients = getFromLocalStorage("ayur_patients") || []
      const updatedPatients = patients.map((p: Patient) => {
        if (p.id === patientData.id) {
          return {
            ...p,
            progress: [...p.progress, newProgressEntry],
          }
        }
        return p
      })

      saveToLocalStorage("ayur_patients", updatedPatients)
      setPatientData({ ...patientData, progress: [...patientData.progress, newProgressEntry] })

      // Reset form
      setSymptoms([])
      setSymptomSeverity({})
      setWellnessScore(50)
      setNotes("")

      toast({
        title: "Progress updated",
        description: `Your wellness score has been recorded: ${Math.round(progressScore)}%`,
      })
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to save progress. Please try again.",
        variant: "destructive",
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  if (!patientData) {
    return (
      <ProtectedRoute requiredRole="patient">
        <div className="min-h-screen bg-background">
          <NavigationHeader title="Progress Tracker" subtitle="Loading your data..." />
          <div className="container mx-auto px-4 py-8">
            <div className="text-center">
              <p className="text-muted-foreground">Loading your progress data...</p>
            </div>
          </div>
        </div>
      </ProtectedRoute>
    )
  }

  const latestProgress = patientData.progress[patientData.progress.length - 1]
  const currentScore = latestProgress?.score || 0

  return (
    <ProtectedRoute requiredRole="patient">
      <div className="min-h-screen bg-background">
        <NavigationHeader title="Progress Tracker" subtitle="Update your wellness journey" />

        <div className="container mx-auto px-4 py-8">
          <div className="max-w-4xl mx-auto">
            {/* Current Status */}
            <Card className="mb-6">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-lg font-semibold mb-2">Current Wellness Score</h3>
                    <p className="text-muted-foreground">Last updated: {latestProgress?.date || "Never"}</p>
                  </div>
                  <div className="text-right">
                    <div className="text-3xl font-bold text-primary mb-2">{currentScore}%</div>
                    <Progress value={currentScore} className="w-32" />
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Self-Assessment Form */}
            <Card className="mb-6">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="h-5 w-5" />
                  Daily Wellness Check-in
                </CardTitle>
                <CardDescription>
                  Help your doctor track your progress by reporting how you're feeling today
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Overall Wellness */}
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label>How are you feeling overall today? {wellnessScore}%</Label>
                    <Slider
                      value={[wellnessScore]}
                      onValueChange={(value) => setWellnessScore(value[0])}
                      max={100}
                      min={0}
                      step={5}
                      className="w-full"
                    />
                    <div className="flex justify-between text-xs text-muted-foreground">
                      <span>Very Poor</span>
                      <span>Fair</span>
                      <span>Excellent</span>
                    </div>
                  </div>
                </div>

                {/* Current Symptoms */}
                <div className="space-y-4">
                  <h4 className="font-medium flex items-center gap-2">
                    <AlertCircle className="h-4 w-4" />
                    Current Symptoms
                  </h4>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                    {commonSymptoms.map((symptom) => (
                      <div key={symptom} className="flex items-center space-x-2">
                        <Checkbox
                          id={symptom}
                          checked={symptoms.includes(symptom)}
                          onCheckedChange={() => toggleSymptom(symptom)}
                        />
                        <Label htmlFor={symptom} className="text-sm">
                          {symptom}
                        </Label>
                      </div>
                    ))}
                  </div>

                  {symptoms.length > 0 && (
                    <div className="space-y-4 mt-6">
                      <h5 className="font-medium">Rate the severity of your symptoms (1 = Mild, 10 = Severe)</h5>
                      {symptoms.map((symptom) => (
                        <div key={symptom} className="space-y-2">
                          <div className="flex items-center justify-between">
                            <Label>{symptom}</Label>
                            <Badge variant="outline">{symptomSeverity[symptom] || 5}/10</Badge>
                          </div>
                          <Slider
                            value={[symptomSeverity[symptom] || 5]}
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

                {/* Notes */}
                <div className="space-y-2">
                  <Label htmlFor="notes">Additional Notes</Label>
                  <Textarea
                    id="notes"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="How are you feeling? Any changes in your condition? Treatment effects?"
                    rows={3}
                  />
                </div>

                <Button onClick={handleSubmit} disabled={isSubmitting} className="w-full">
                  <Save className="h-4 w-4 mr-2" />
                  {isSubmitting ? "Saving..." : "Save Progress Update"}
                </Button>
              </CardContent>
            </Card>

            {/* Recent Progress */}
            <Card>
              <CardHeader>
                <CardTitle>Recent Progress History</CardTitle>
                <CardDescription>Your wellness journey over time</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {patientData.progress.length === 0 ? (
                    <div className="text-center py-8">
                      <p className="text-muted-foreground">
                        No progress entries yet. Start tracking your wellness above!
                      </p>
                    </div>
                  ) : (
                    patientData.progress
                      .slice()
                      .reverse()
                      .slice(0, 5)
                      .map((entry, index) => (
                        <Card key={index} className="border-l-4 border-l-primary/20">
                          <CardContent className="p-4">
                            <div className="flex items-center justify-between mb-2">
                              <div className="font-medium">{entry.date}</div>
                              <div className="flex items-center gap-2">
                                <Progress value={entry.score} className="w-20" />
                                <span className="text-sm font-medium">{entry.score}%</span>
                              </div>
                            </div>
                            {entry.symptoms.length > 0 && (
                              <div className="mb-2">
                                <p className="text-xs text-muted-foreground mb-1">Symptoms:</p>
                                <div className="flex flex-wrap gap-1">
                                  {entry.symptoms.map((symptom, i) => (
                                    <Badge key={i} variant="outline" className="text-xs">
                                      {symptom}
                                    </Badge>
                                  ))}
                                </div>
                              </div>
                            )}
                            {entry.notes && <p className="text-sm text-muted-foreground">{entry.notes}</p>}
                          </CardContent>
                        </Card>
                      ))
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </ProtectedRoute>
  )
}
