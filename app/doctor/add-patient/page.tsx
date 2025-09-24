"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import ProtectedRoute from "@/components/protected-route"
import NavigationHeader from "@/components/navigation-header"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Slider } from "@/components/ui/slider"
import { Progress } from "@/components/ui/progress"
import { ArrowLeft, ArrowRight, Save, User, FileText, Stethoscope, Brain, CheckCircle } from "lucide-react"
import { type Patient, saveToLocalStorage, getFromLocalStorage } from "@/lib/mock-data"
import { useToast } from "@/hooks/use-toast"
import Link from "next/link"

interface PatientFormData {
  // Basic Info
  name: string
  age: number
  email: string
  phone: string

  // Case History
  chief_complaint: string
  history_of_present_illness: string
  past_medical_history: string
  family_history: string
  diet: string
  exercise: string
  sleep: string
  stress_level: number
  mood: string
  anxiety_level: number
  depression_level: number

  // Physical Exam
  nadi_vata: number
  nadi_pitta: number
  nadi_kapha: number
  nadi_notes: string
  jihva_color: string
  jihva_coating: string
  jihva_texture: string
  jihva_notes: string
  netra_color: string
  netra_clarity: string
  netra_discharge: boolean
  netra_notes: string
  general_appearance: string
  blood_pressure: string
  pulse_rate: number
  temperature: number
  weight: number
  height: number

  // Dosha Assessment
  vata_score: number
  pitta_score: number
  kapha_score: number

  // Diagnosis
  diagnosis: string
  prakriti: string
  vikriti: string
}

const initialFormData: PatientFormData = {
  name: "",
  age: 30,
  email: "",
  phone: "",
  chief_complaint: "",
  history_of_present_illness: "",
  past_medical_history: "",
  family_history: "",
  diet: "",
  exercise: "",
  sleep: "",
  stress_level: 5,
  mood: "",
  anxiety_level: 5,
  depression_level: 5,
  nadi_vata: 5,
  nadi_pitta: 5,
  nadi_kapha: 5,
  nadi_notes: "",
  jihva_color: "",
  jihva_coating: "",
  jihva_texture: "",
  jihva_notes: "",
  netra_color: "",
  netra_clarity: "",
  netra_discharge: false,
  netra_notes: "",
  general_appearance: "",
  blood_pressure: "",
  pulse_rate: 72,
  temperature: 98.6,
  weight: 70,
  height: 170,
  vata_score: 5,
  pitta_score: 5,
  kapha_score: 5,
  diagnosis: "",
  prakriti: "",
  vikriti: "",
}

const steps = [
  { id: 1, title: "Basic Information", icon: User },
  { id: 2, title: "Case History", icon: FileText },
  { id: 3, title: "Physical Examination", icon: Stethoscope },
  { id: 4, title: "Dosha Assessment", icon: Brain },
  { id: 5, title: "Diagnosis & Summary", icon: CheckCircle },
]

export default function AddPatientPage() {
  const [currentStep, setCurrentStep] = useState(1)
  const [formData, setFormData] = useState<PatientFormData>(initialFormData)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [isSubmitting, setIsSubmitting] = useState(false)

  const router = useRouter()
  const { toast } = useToast()

  const updateFormData = (field: keyof PatientFormData, value: any) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: "" }))
    }
  }

  const validateStep = (step: number): boolean => {
    const newErrors: Record<string, string> = {}

    switch (step) {
      case 1:
        if (!formData.name.trim()) newErrors.name = "Name is required"
        if (!formData.email.trim()) newErrors.email = "Email is required"
        if (formData.age < 1 || formData.age > 120) newErrors.age = "Please enter a valid age"
        break
      case 2:
        if (!formData.chief_complaint.trim()) newErrors.chief_complaint = "Chief complaint is required"
        break
      case 5:
        if (!formData.diagnosis.trim()) newErrors.diagnosis = "Diagnosis is required"
        if (!formData.prakriti.trim()) newErrors.prakriti = "Prakriti assessment is required"
        if (!formData.vikriti.trim()) newErrors.vikriti = "Vikriti assessment is required"
        break
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const nextStep = () => {
    if (validateStep(currentStep)) {
      setCurrentStep((prev) => Math.min(prev + 1, steps.length))
    }
  }

  const prevStep = () => {
    setCurrentStep((prev) => Math.max(prev - 1, 1))
  }

  const handleSubmit = async () => {
    if (!validateStep(currentStep)) return

    setIsSubmitting(true)

    try {
      // Create new patient object
      const newPatient: Patient = {
        id: `p${Date.now()}`,
        name: formData.name,
        age: formData.age,
        email: formData.email,
        phone: formData.phone,
        prakriti: formData.prakriti,
        vikriti: formData.vikriti,
        dosha_scores: {
          vata: formData.vata_score,
          pitta: formData.pitta_score,
          kapha: formData.kapha_score,
        },
        diagnosis: formData.diagnosis,
        prescriptions: [],
        progress: [
          {
            date: new Date().toISOString().split("T")[0],
            score: 0,
            symptoms: [],
            notes: "Initial assessment completed",
          },
        ],
        appointments: [],
        case_history: {
          chief_complaint: formData.chief_complaint,
          history_of_present_illness: formData.history_of_present_illness,
          past_medical_history: formData.past_medical_history,
          family_history: formData.family_history,
          lifestyle: {
            diet: formData.diet,
            exercise: formData.exercise,
            sleep: formData.sleep,
            stress_level: formData.stress_level,
          },
          mental_health: {
            mood: formData.mood,
            anxiety_level: formData.anxiety_level,
            depression_level: formData.depression_level,
          },
        },
        physical_exam: {
          nadi_pariksha: {
            vata: formData.nadi_vata,
            pitta: formData.nadi_pitta,
            kapha: formData.nadi_kapha,
            notes: formData.nadi_notes,
          },
          jihva_pariksha: {
            color: formData.jihva_color,
            coating: formData.jihva_coating,
            texture: formData.jihva_texture,
            notes: formData.jihva_notes,
          },
          netra_pariksha: {
            color: formData.netra_color,
            clarity: formData.netra_clarity,
            discharge: formData.netra_discharge,
            notes: formData.netra_notes,
          },
          general_appearance: formData.general_appearance,
          vital_signs: {
            blood_pressure: formData.blood_pressure,
            pulse_rate: formData.pulse_rate,
            temperature: formData.temperature,
            weight: formData.weight,
            height: formData.height,
          },
        },
      }

      // Save to localStorage
      const existingPatients = getFromLocalStorage("ayur_patients") || []
      existingPatients.push(newPatient)
      saveToLocalStorage("ayur_patients", existingPatients)

      toast({
        title: "Patient added successfully",
        description: `${newPatient.name} has been added to your patient list.`,
      })

      router.push("/doctor")
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to add patient. Please try again.",
        variant: "destructive",
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  const renderStepContent = () => {
    switch (currentStep) {
      case 1:
        return (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="name">Full Name *</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => updateFormData("name", e.target.value)}
                  placeholder="Enter patient's full name"
                />
                {errors.name && <p className="text-sm text-destructive">{errors.name}</p>}
              </div>

              <div className="space-y-2">
                <Label htmlFor="age">Age *</Label>
                <Input
                  id="age"
                  type="number"
                  value={formData.age}
                  onChange={(e) => updateFormData("age", Number.parseInt(e.target.value) || 0)}
                  placeholder="Enter age"
                />
                {errors.age && <p className="text-sm text-destructive">{errors.age}</p>}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="email">Email *</Label>
                <Input
                  id="email"
                  type="email"
                  value={formData.email}
                  onChange={(e) => updateFormData("email", e.target.value)}
                  placeholder="Enter email address"
                />
                {errors.email && <p className="text-sm text-destructive">{errors.email}</p>}
              </div>

              <div className="space-y-2">
                <Label htmlFor="phone">Phone Number</Label>
                <Input
                  id="phone"
                  value={formData.phone}
                  onChange={(e) => updateFormData("phone", e.target.value)}
                  placeholder="Enter phone number"
                />
              </div>
            </div>
          </div>
        )

      case 2:
        return (
          <div className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="chief_complaint">Chief Complaint *</Label>
              <Textarea
                id="chief_complaint"
                value={formData.chief_complaint}
                onChange={(e) => updateFormData("chief_complaint", e.target.value)}
                placeholder="What is the main health concern?"
                rows={3}
              />
              {errors.chief_complaint && <p className="text-sm text-destructive">{errors.chief_complaint}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="history_present">History of Present Illness</Label>
              <Textarea
                id="history_present"
                value={formData.history_of_present_illness}
                onChange={(e) => updateFormData("history_of_present_illness", e.target.value)}
                placeholder="Describe the current illness timeline and symptoms"
                rows={3}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="past_medical">Past Medical History</Label>
                <Textarea
                  id="past_medical"
                  value={formData.past_medical_history}
                  onChange={(e) => updateFormData("past_medical_history", e.target.value)}
                  placeholder="Previous illnesses, surgeries, medications"
                  rows={3}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="family_history">Family History</Label>
                <Textarea
                  id="family_history"
                  value={formData.family_history}
                  onChange={(e) => updateFormData("family_history", e.target.value)}
                  placeholder="Relevant family medical history"
                  rows={3}
                />
              </div>
            </div>

            <div className="space-y-4">
              <h4 className="font-medium">Lifestyle Assessment</h4>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="diet">Diet Habits</Label>
                  <Textarea
                    id="diet"
                    value={formData.diet}
                    onChange={(e) => updateFormData("diet", e.target.value)}
                    placeholder="Describe eating habits"
                    rows={2}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="exercise">Exercise Routine</Label>
                  <Textarea
                    id="exercise"
                    value={formData.exercise}
                    onChange={(e) => updateFormData("exercise", e.target.value)}
                    placeholder="Physical activity level"
                    rows={2}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="sleep">Sleep Pattern</Label>
                  <Textarea
                    id="sleep"
                    value={formData.sleep}
                    onChange={(e) => updateFormData("sleep", e.target.value)}
                    placeholder="Sleep quality and duration"
                    rows={2}
                  />
                </div>
              </div>

              <div className="space-y-4">
                <div className="space-y-2">
                  <Label>Stress Level: {formData.stress_level}/10</Label>
                  <Slider
                    value={[formData.stress_level]}
                    onValueChange={(value) => updateFormData("stress_level", value[0])}
                    max={10}
                    min={1}
                    step={1}
                    className="w-full"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Anxiety Level: {formData.anxiety_level}/10</Label>
                    <Slider
                      value={[formData.anxiety_level]}
                      onValueChange={(value) => updateFormData("anxiety_level", value[0])}
                      max={10}
                      min={1}
                      step={1}
                      className="w-full"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label>Depression Level: {formData.depression_level}/10</Label>
                    <Slider
                      value={[formData.depression_level]}
                      onValueChange={(value) => updateFormData("depression_level", value[0])}
                      max={10}
                      min={1}
                      step={1}
                      className="w-full"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        )

      case 3:
        return (
          <div className="space-y-6">
            <div className="space-y-4">
              <h4 className="font-medium">Nadi Pariksha (Pulse Examination)</h4>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label>Vata: {formData.nadi_vata}/10</Label>
                  <Slider
                    value={[formData.nadi_vata]}
                    onValueChange={(value) => updateFormData("nadi_vata", value[0])}
                    max={10}
                    min={1}
                    step={1}
                    className="w-full"
                  />
                </div>

                <div className="space-y-2">
                  <Label>Pitta: {formData.nadi_pitta}/10</Label>
                  <Slider
                    value={[formData.nadi_pitta]}
                    onValueChange={(value) => updateFormData("nadi_pitta", value[0])}
                    max={10}
                    min={1}
                    step={1}
                    className="w-full"
                  />
                </div>

                <div className="space-y-2">
                  <Label>Kapha: {formData.nadi_kapha}/10</Label>
                  <Slider
                    value={[formData.nadi_kapha]}
                    onValueChange={(value) => updateFormData("nadi_kapha", value[0])}
                    max={10}
                    min={1}
                    step={1}
                    className="w-full"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="nadi_notes">Nadi Pariksha Notes</Label>
                <Textarea
                  id="nadi_notes"
                  value={formData.nadi_notes}
                  onChange={(e) => updateFormData("nadi_notes", e.target.value)}
                  placeholder="Additional observations about pulse"
                  rows={2}
                />
              </div>
            </div>

            <div className="space-y-4">
              <h4 className="font-medium">Jihva Pariksha (Tongue Examination)</h4>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="jihva_color">Color</Label>
                  <Select value={formData.jihva_color} onValueChange={(value) => updateFormData("jihva_color", value)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select color" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="pink">Pink</SelectItem>
                      <SelectItem value="pale">Pale</SelectItem>
                      <SelectItem value="red">Red</SelectItem>
                      <SelectItem value="dark">Dark</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="jihva_coating">Coating</Label>
                  <Select
                    value={formData.jihva_coating}
                    onValueChange={(value) => updateFormData("jihva_coating", value)}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select coating" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">None</SelectItem>
                      <SelectItem value="thin_white">Thin White</SelectItem>
                      <SelectItem value="thick_white">Thick White</SelectItem>
                      <SelectItem value="yellow">Yellow</SelectItem>
                      <SelectItem value="brown">Brown</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="jihva_texture">Texture</Label>
                  <Select
                    value={formData.jihva_texture}
                    onValueChange={(value) => updateFormData("jihva_texture", value)}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select texture" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="smooth">Smooth</SelectItem>
                      <SelectItem value="rough">Rough</SelectItem>
                      <SelectItem value="dry">Dry</SelectItem>
                      <SelectItem value="moist">Moist</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <h4 className="font-medium">Vital Signs</h4>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="blood_pressure">Blood Pressure</Label>
                  <Input
                    id="blood_pressure"
                    value={formData.blood_pressure}
                    onChange={(e) => updateFormData("blood_pressure", e.target.value)}
                    placeholder="120/80"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="pulse_rate">Pulse Rate</Label>
                  <Input
                    id="pulse_rate"
                    type="number"
                    value={formData.pulse_rate}
                    onChange={(e) => updateFormData("pulse_rate", Number.parseInt(e.target.value) || 0)}
                    placeholder="72"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="weight">Weight (kg)</Label>
                  <Input
                    id="weight"
                    type="number"
                    value={formData.weight}
                    onChange={(e) => updateFormData("weight", Number.parseFloat(e.target.value) || 0)}
                    placeholder="70"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="height">Height (cm)</Label>
                  <Input
                    id="height"
                    type="number"
                    value={formData.height}
                    onChange={(e) => updateFormData("height", Number.parseFloat(e.target.value) || 0)}
                    placeholder="170"
                  />
                </div>
              </div>
            </div>
          </div>
        )

      case 4:
        return (
          <div className="space-y-6">
            <div className="text-center mb-6">
              <h4 className="font-medium mb-2">Dosha Assessment</h4>
              <p className="text-sm text-muted-foreground">
                Rate each dosha based on your examination findings (1 = Low, 10 = High)
              </p>
            </div>

            <div className="space-y-6">
              <div className="space-y-2">
                <Label>Vata Score: {formData.vata_score}/10</Label>
                <Slider
                  value={[formData.vata_score]}
                  onValueChange={(value) => updateFormData("vata_score", value[0])}
                  max={10}
                  min={1}
                  step={1}
                  className="w-full"
                />
                <p className="text-xs text-muted-foreground">
                  Movement, circulation, nervous system, dryness, irregularity
                </p>
              </div>

              <div className="space-y-2">
                <Label>Pitta Score: {formData.pitta_score}/10</Label>
                <Slider
                  value={[formData.pitta_score]}
                  onValueChange={(value) => updateFormData("pitta_score", value[0])}
                  max={10}
                  min={1}
                  step={1}
                  className="w-full"
                />
                <p className="text-xs text-muted-foreground">Metabolism, digestion, heat, inflammation, intensity</p>
              </div>

              <div className="space-y-2">
                <Label>Kapha Score: {formData.kapha_score}/10</Label>
                <Slider
                  value={[formData.kapha_score]}
                  onValueChange={(value) => updateFormData("kapha_score", value[0])}
                  max={10}
                  min={1}
                  step={1}
                  className="w-full"
                />
                <p className="text-xs text-muted-foreground">Structure, immunity, lubrication, stability, heaviness</p>
              </div>
            </div>

            <div className="bg-muted/50 p-4 rounded-lg">
              <h5 className="font-medium mb-2">Dosha Analysis</h5>
              <div className="text-sm space-y-1">
                <p>
                  <strong>Dominant Dosha:</strong>{" "}
                  {formData.vata_score >= formData.pitta_score && formData.vata_score >= formData.kapha_score
                    ? "Vata"
                    : formData.pitta_score >= formData.kapha_score
                      ? "Pitta"
                      : "Kapha"}
                </p>
                <p>
                  <strong>Imbalance Level:</strong>{" "}
                  {Math.max(formData.vata_score, formData.pitta_score, formData.kapha_score) > 7
                    ? "High"
                    : Math.max(formData.vata_score, formData.pitta_score, formData.kapha_score) > 5
                      ? "Moderate"
                      : "Low"}
                </p>
              </div>
            </div>
          </div>
        )

      case 5:
        return (
          <div className="space-y-6">
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="prakriti">Prakriti (Constitutional Type) *</Label>
                <Select value={formData.prakriti} onValueChange={(value) => updateFormData("prakriti", value)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select constitutional type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Vata">Vata</SelectItem>
                    <SelectItem value="Pitta">Pitta</SelectItem>
                    <SelectItem value="Kapha">Kapha</SelectItem>
                    <SelectItem value="Vata-Pitta">Vata-Pitta</SelectItem>
                    <SelectItem value="Vata-Kapha">Vata-Kapha</SelectItem>
                    <SelectItem value="Pitta-Kapha">Pitta-Kapha</SelectItem>
                    <SelectItem value="Tridoshic">Tridoshic</SelectItem>
                  </SelectContent>
                </Select>
                {errors.prakriti && <p className="text-sm text-destructive">{errors.prakriti}</p>}
              </div>

              <div className="space-y-2">
                <Label htmlFor="vikriti">Vikriti (Current Imbalance) *</Label>
                <Select value={formData.vikriti} onValueChange={(value) => updateFormData("vikriti", value)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select current imbalance" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Balanced">Balanced</SelectItem>
                    <SelectItem value="High Vata">High Vata</SelectItem>
                    <SelectItem value="High Pitta">High Pitta</SelectItem>
                    <SelectItem value="High Kapha">High Kapha</SelectItem>
                    <SelectItem value="Vata-Pitta Imbalance">Vata-Pitta Imbalance</SelectItem>
                    <SelectItem value="Vata-Kapha Imbalance">Vata-Kapha Imbalance</SelectItem>
                    <SelectItem value="Pitta-Kapha Imbalance">Pitta-Kapha Imbalance</SelectItem>
                  </SelectContent>
                </Select>
                {errors.vikriti && <p className="text-sm text-destructive">{errors.vikriti}</p>}
              </div>

              <div className="space-y-2">
                <Label htmlFor="diagnosis">Primary Diagnosis *</Label>
                <Textarea
                  id="diagnosis"
                  value={formData.diagnosis}
                  onChange={(e) => updateFormData("diagnosis", e.target.value)}
                  placeholder="Enter primary diagnosis and treatment approach"
                  rows={3}
                />
                {errors.diagnosis && <p className="text-sm text-destructive">{errors.diagnosis}</p>}
              </div>
            </div>

            <div className="bg-muted/50 p-4 rounded-lg">
              <h5 className="font-medium mb-3">Patient Summary</h5>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                <div>
                  <p>
                    <strong>Name:</strong> {formData.name}
                  </p>
                  <p>
                    <strong>Age:</strong> {formData.age}
                  </p>
                  <p>
                    <strong>Email:</strong> {formData.email}
                  </p>
                  <p>
                    <strong>Chief Complaint:</strong> {formData.chief_complaint}
                  </p>
                </div>
                <div>
                  <p>
                    <strong>Prakriti:</strong> {formData.prakriti}
                  </p>
                  <p>
                    <strong>Vikriti:</strong> {formData.vikriti}
                  </p>
                  <p>
                    <strong>Dosha Scores:</strong> V:{formData.vata_score} P:{formData.pitta_score} K:
                    {formData.kapha_score}
                  </p>
                  <p>
                    <strong>Diagnosis:</strong> {formData.diagnosis}
                  </p>
                </div>
              </div>
            </div>
          </div>
        )

      default:
        return null
    }
  }

  return (
    <ProtectedRoute requiredRole="doctor">
      <div className="min-h-screen bg-background">
        <NavigationHeader title="Add New Patient" subtitle="Complete patient assessment" />

        <div className="container mx-auto px-4 py-8">
          <div className="max-w-4xl mx-auto">
            {/* Back Button */}
            <Link href="/doctor" className="inline-flex items-center gap-2 text-primary hover:text-primary/80 mb-6">
              <ArrowLeft className="h-4 w-4" />
              Back to Dashboard
            </Link>

            {/* Progress Steps */}
            <div className="mb-8">
              <div className="flex items-center justify-between mb-4">
                {steps.map((step, index) => {
                  const Icon = step.icon
                  const isActive = currentStep === step.id
                  const isCompleted = currentStep > step.id

                  return (
                    <div key={step.id} className="flex items-center">
                      <div
                        className={`flex items-center justify-center w-10 h-10 rounded-full border-2 ${
                          isCompleted
                            ? "bg-primary border-primary text-primary-foreground"
                            : isActive
                              ? "border-primary text-primary"
                              : "border-muted-foreground text-muted-foreground"
                        }`}
                      >
                        <Icon className="h-5 w-5" />
                      </div>
                      {index < steps.length - 1 && (
                        <div className={`w-full h-0.5 mx-4 ${isCompleted ? "bg-primary" : "bg-muted"}`} />
                      )}
                    </div>
                  )
                })}
              </div>

              <div className="flex justify-between text-sm">
                {steps.map((step) => (
                  <div key={step.id} className="text-center flex-1 flex items-center justify-center">
                    <p className={currentStep === step.id ? "text-primary font-medium" : "text-muted-foreground"}>
                      {step.title}
                    </p>
                  </div>
                ))}
              </div>

              <Progress value={(currentStep / steps.length) * 100} className="mt-4" />
            </div>

            {/* Form Content */}
            <Card>
              <CardHeader>
                <div className="flex items-center gap-3">
                  {(() => {
                    const Icon = steps[currentStep - 1].icon
                    return <Icon className="h-6 w-6 text-primary" />
                  })()}
                  <div>
                    <CardTitle>{steps[currentStep - 1].title}</CardTitle>
                    <CardDescription>
                      Step {currentStep} of {steps.length}
                    </CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent>{renderStepContent()}</CardContent>
            </Card>

            {/* Navigation Buttons */}
            <div className="flex justify-between mt-6">
              <Button variant="outline" onClick={prevStep} disabled={currentStep === 1}>
                <ArrowLeft className="h-4 w-4 mr-2" />
                Previous
              </Button>

              {currentStep === steps.length ? (
                <Button onClick={handleSubmit} disabled={isSubmitting}>
                  <Save className="h-4 w-4 mr-2" />
                  {isSubmitting ? "Adding Patient..." : "Add Patient"}
                </Button>
              ) : (
                <Button onClick={nextStep}>
                  Next
                  <ArrowRight className="h-4 w-4 ml-2" />
                </Button>
              )}
            </div>
          </div>
        </div>
      </div>
    </ProtectedRoute>
  )
}
