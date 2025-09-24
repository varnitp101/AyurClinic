"use client"

import { useState, useEffect } from "react"
import { useParams, useRouter } from "next/navigation"
import { type Patient, getFromLocalStorage } from "@/lib/mock-data"
import ProtectedRoute from "@/components/protected-route"
import NavigationHeader from "@/components/navigation-header"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Separator } from "@/components/ui/separator"
import { ArrowLeft, Stethoscope, Pill, TrendingUp, FileText } from "lucide-react"
import Link from "next/link"
import { LineChart, Line, XAxis, YAxis, CartesianGrid, ResponsiveContainer } from "recharts"
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"

export default function PatientProfilePage() {
  const params = useParams()
  const router = useRouter()
  const [patient, setPatient] = useState<Patient | null>(null)

  useEffect(() => {
    const patients = getFromLocalStorage("ayur_patients") || []
    const foundPatient = patients.find((p: Patient) => p.id === params.id)
    setPatient(foundPatient || null)
  }, [params.id])

  if (!patient) {
    return (
      <ProtectedRoute requiredRole="doctor">
        <div className="min-h-screen bg-background">
          <NavigationHeader title="Patient Profile" subtitle="Loading patient information..." />
          <div className="container mx-auto px-4 py-8">
            <div className="text-center">
              <p className="text-muted-foreground">Patient not found or loading...</p>
            </div>
          </div>
        </div>
      </ProtectedRoute>
    )
  }

  const latestProgress = patient.progress[patient.progress.length - 1]
  const progressPercentage = latestProgress?.score || 0

  const getDoshaColor = (dosha: string) => {
    if (dosha.toLowerCase().includes("vata")) return "bg-blue-100 text-blue-800"
    if (dosha.toLowerCase().includes("pitta")) return "bg-red-100 text-red-800"
    if (dosha.toLowerCase().includes("kapha")) return "bg-green-100 text-green-800"
    return "bg-gray-100 text-gray-800"
  }

  const nextAppointment = patient.appointments
    .filter((apt) => apt.status === "scheduled")
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())[0]

  return (
    <ProtectedRoute requiredRole="doctor">
      <div className="min-h-screen bg-background">
        <NavigationHeader title={`${patient.name} - Patient Profile`} subtitle="Complete patient information" />

        <div className="container mx-auto px-4 py-8">
          {/* Back Button */}
          <Link href="/doctor" className="inline-flex items-center gap-2 text-primary hover:text-primary/80 mb-6">
            <ArrowLeft className="h-4 w-4" />
            Back to Dashboard
          </Link>

          {/* Patient Header */}
          <Card className="mb-6">
            <CardContent className="p-6">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <h2 className="text-2xl font-bold">{patient.name}</h2>
                      <p className="text-muted-foreground">
                        Age {patient.age} • {patient.email} • {patient.phone}
                      </p>
                    </div>
                    <Badge className={getDoshaColor(patient.vikriti)}>{patient.vikriti}</Badge>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <div>
                      <p className="text-sm text-muted-foreground">Progress</p>
                      <div className="flex items-center gap-2">
                        <Progress value={progressPercentage} className="flex-1" />
                        <span className="text-sm font-medium">{progressPercentage}%</span>
                      </div>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Prakriti</p>
                      <p className="font-medium">{patient.prakriti}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Dosha Scores</p>
                      <p className="font-medium">
                        V:{patient.dosha_scores.vata} P:{patient.dosha_scores.pitta} K:{patient.dosha_scores.kapha}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Next Appointment</p>
                      <p className="font-medium">{nextAppointment ? `${nextAppointment.date}` : "Not scheduled"}</p>
                    </div>
                  </div>
                </div>

                <div className="flex gap-2">
                  <Link href={`/doctor/prescribe/${patient.id}`}>
                    <Button>
                      <Pill className="h-4 w-4 mr-2" />
                      Create Prescription
                    </Button>
                  </Link>
                  <Link href={`/doctor/checkup/${patient.id}`}>
                    <Button variant="outline">
                      <Stethoscope className="h-4 w-4 mr-2" />
                      Start Check-up
                    </Button>
                  </Link>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Patient Details Tabs */}
          <Tabs defaultValue="overview" className="space-y-6">
            <TabsList>
              <TabsTrigger value="overview">Overview</TabsTrigger>
              <TabsTrigger value="case-history">Case History</TabsTrigger>
              <TabsTrigger value="examination">Physical Exam</TabsTrigger>
              <TabsTrigger value="prescriptions">Prescriptions</TabsTrigger>
              <TabsTrigger value="progress">Progress</TabsTrigger>
            </TabsList>

            <TabsContent value="overview" className="space-y-6">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Current Diagnosis</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-muted-foreground mb-4">{patient.diagnosis || "No diagnosis recorded yet"}</p>
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span className="text-sm">Constitutional Type:</span>
                        <span className="text-sm font-medium">{patient.prakriti}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm">Current Imbalance:</span>
                        <span className="text-sm font-medium">{patient.vikriti}</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Active Treatments</CardTitle>
                  </CardHeader>
                  <CardContent>
                    {patient.prescriptions.length === 0 ? (
                      <p className="text-muted-foreground">No active prescriptions</p>
                    ) : (
                      <div className="space-y-2">
                        {patient.prescriptions.slice(0, 3).map((prescription) => (
                          <div key={prescription.id} className="flex justify-between items-center">
                            <div>
                              <p className="font-medium">{prescription.name}</p>
                              <p className="text-sm text-muted-foreground">{prescription.dosage}</p>
                            </div>
                            <Badge variant="outline">{prescription.type}</Badge>
                          </div>
                        ))}
                        {patient.prescriptions.length > 3 && (
                          <p className="text-sm text-muted-foreground">
                            +{patient.prescriptions.length - 3} more prescriptions
                          </p>
                        )}
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>

              <Card>
                <CardHeader>
                  <CardTitle>Progress Chart</CardTitle>
                </CardHeader>
                <CardContent>
                  {patient.progress.length > 0 ? (
                    <ChartContainer
                      aria-label="Patient progress over time"
                      config={{
                        progress: {
                          label: "Improvement (%)",
                          color: "hsl(142 45% 35%)", // herbal green
                        },
                      }}
                      className="h-64"
                    >
                      <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={patient.progress} margin={{ left: 12, right: 12 }}>
                          <CartesianGrid strokeDasharray="4 4" />
                          <XAxis dataKey="date" tickLine={false} axisLine={false} />
                          <YAxis domain={[0, 100]} tickLine={false} axisLine={false} />
                          <ChartTooltip content={<ChartTooltipContent nameKey="progress" labelKey="date" />} />
                          <Line
                            type="monotone"
                            dataKey="score"
                            name="Improvement"
                            stroke="var(--color-progress)"
                            strokeWidth={2}
                            dot={{ r: 2 }}
                            activeDot={{ r: 4 }}
                          />
                        </LineChart>
                      </ResponsiveContainer>
                    </ChartContainer>
                  ) : (
                    <div className="text-center py-8">
                      <p className="text-muted-foreground">No progress data available</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="case-history" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <FileText className="h-5 w-5" />
                    Case History
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div>
                    <h4 className="font-medium mb-2">Chief Complaint</h4>
                    <p className="text-muted-foreground">{patient.case_history.chief_complaint || "Not recorded"}</p>
                  </div>

                  <Separator />

                  <div>
                    <h4 className="font-medium mb-2">History of Present Illness</h4>
                    <p className="text-muted-foreground">
                      {patient.case_history.history_of_present_illness || "Not recorded"}
                    </p>
                  </div>

                  <Separator />

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <h4 className="font-medium mb-2">Past Medical History</h4>
                      <p className="text-muted-foreground">
                        {patient.case_history.past_medical_history || "Not recorded"}
                      </p>
                    </div>
                    <div>
                      <h4 className="font-medium mb-2">Family History</h4>
                      <p className="text-muted-foreground">{patient.case_history.family_history || "Not recorded"}</p>
                    </div>
                  </div>

                  <Separator />

                  <div>
                    <h4 className="font-medium mb-4">Lifestyle Assessment</h4>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div>
                        <h5 className="text-sm font-medium mb-1">Diet</h5>
                        <p className="text-sm text-muted-foreground">
                          {patient.case_history.lifestyle.diet || "Not recorded"}
                        </p>
                      </div>
                      <div>
                        <h5 className="text-sm font-medium mb-1">Exercise</h5>
                        <p className="text-sm text-muted-foreground">
                          {patient.case_history.lifestyle.exercise || "Not recorded"}
                        </p>
                      </div>
                      <div>
                        <h5 className="text-sm font-medium mb-1">Sleep</h5>
                        <p className="text-sm text-muted-foreground">
                          {patient.case_history.lifestyle.sleep || "Not recorded"}
                        </p>
                      </div>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
                      <div>
                        <h5 className="text-sm font-medium mb-1">Stress Level</h5>
                        <div className="flex items-center gap-2">
                          <Progress value={patient.case_history.lifestyle.stress_level * 10} className="flex-1" />
                          <span className="text-sm">{patient.case_history.lifestyle.stress_level}/10</span>
                        </div>
                      </div>
                      <div>
                        <h5 className="text-sm font-medium mb-1">Anxiety Level</h5>
                        <div className="flex items-center gap-2">
                          <Progress value={patient.case_history.mental_health.anxiety_level * 10} className="flex-1" />
                          <span className="text-sm">{patient.case_history.mental_health.anxiety_level}/10</span>
                        </div>
                      </div>
                      <div>
                        <h5 className="text-sm font-medium mb-1">Depression Level</h5>
                        <div className="flex items-center gap-2">
                          <Progress
                            value={patient.case_history.mental_health.depression_level * 10}
                            className="flex-1"
                          />
                          <span className="text-sm">{patient.case_history.mental_health.depression_level}/10</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="examination" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Stethoscope className="h-5 w-5" />
                    Physical Examination
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div>
                    <h4 className="font-medium mb-4">Nadi Pariksha (Pulse Examination)</h4>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div>
                        <h5 className="text-sm font-medium mb-1">Vata</h5>
                        <div className="flex items-center gap-2">
                          <Progress value={patient.physical_exam.nadi_pariksha.vata * 10} className="flex-1" />
                          <span className="text-sm">{patient.physical_exam.nadi_pariksha.vata}/10</span>
                        </div>
                      </div>
                      <div>
                        <h5 className="text-sm font-medium mb-1">Pitta</h5>
                        <div className="flex items-center gap-2">
                          <Progress value={patient.physical_exam.nadi_pariksha.pitta * 10} className="flex-1" />
                          <span className="text-sm">{patient.physical_exam.nadi_pariksha.pitta}/10</span>
                        </div>
                      </div>
                      <div>
                        <h5 className="text-sm font-medium mb-1">Kapha</h5>
                        <div className="flex items-center gap-2">
                          <Progress value={patient.physical_exam.nadi_pariksha.kapha * 10} className="flex-1" />
                          <span className="text-sm">{patient.physical_exam.nadi_pariksha.kapha}/10</span>
                        </div>
                      </div>
                    </div>
                    {patient.physical_exam.nadi_pariksha.notes && (
                      <p className="text-sm text-muted-foreground mt-2">
                        <strong>Notes:</strong> {patient.physical_exam.nadi_pariksha.notes}
                      </p>
                    )}
                  </div>

                  <Separator />

                  <div>
                    <h4 className="font-medium mb-4">Jihva Pariksha (Tongue Examination)</h4>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div>
                        <h5 className="text-sm font-medium mb-1">Color</h5>
                        <p className="text-sm text-muted-foreground">
                          {patient.physical_exam.jihva_pariksha.color || "Not recorded"}
                        </p>
                      </div>
                      <div>
                        <h5 className="text-sm font-medium mb-1">Coating</h5>
                        <p className="text-sm text-muted-foreground">
                          {patient.physical_exam.jihva_pariksha.coating || "Not recorded"}
                        </p>
                      </div>
                      <div>
                        <h5 className="text-sm font-medium mb-1">Texture</h5>
                        <p className="text-sm text-muted-foreground">
                          {patient.physical_exam.jihva_pariksha.texture || "Not recorded"}
                        </p>
                      </div>
                    </div>
                  </div>

                  <Separator />

                  <div>
                    <h4 className="font-medium mb-4">Vital Signs</h4>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      <div>
                        <h5 className="text-sm font-medium mb-1">Blood Pressure</h5>
                        <p className="text-sm text-muted-foreground">
                          {patient.physical_exam.vital_signs.blood_pressure || "Not recorded"}
                        </p>
                      </div>
                      <div>
                        <h5 className="text-sm font-medium mb-1">Pulse Rate</h5>
                        <p className="text-sm text-muted-foreground">
                          {patient.physical_exam.vital_signs.pulse_rate || "Not recorded"} bpm
                        </p>
                      </div>
                      <div>
                        <h5 className="text-sm font-medium mb-1">Weight</h5>
                        <p className="text-sm text-muted-foreground">
                          {patient.physical_exam.vital_signs.weight || "Not recorded"} kg
                        </p>
                      </div>
                      <div>
                        <h5 className="text-sm font-medium mb-1">Height</h5>
                        <p className="text-sm text-muted-foreground">
                          {patient.physical_exam.vital_signs.height || "Not recorded"} cm
                        </p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="prescriptions" className="space-y-6">
              <div className="flex justify-between items-center">
                <h3 className="text-lg font-semibold">Prescription History</h3>
                <Link href={`/doctor/prescribe/${patient.id}`}>
                  <Button>
                    <Pill className="h-4 w-4 mr-2" />
                    New Prescription
                  </Button>
                </Link>
              </div>

              <div className="grid gap-4">
                {patient.prescriptions.length === 0 ? (
                  <Card>
                    <CardContent className="flex flex-col items-center justify-center py-12">
                      <Pill className="h-12 w-12 text-muted-foreground mb-4" />
                      <h3 className="text-lg font-semibold mb-2">No Prescriptions</h3>
                      <p className="text-muted-foreground text-center mb-4">
                        This patient doesn't have any prescriptions yet.
                      </p>
                      <Link href={`/doctor/prescribe/${patient.id}`}>
                        <Button>Create First Prescription</Button>
                      </Link>
                    </CardContent>
                  </Card>
                ) : (
                  patient.prescriptions.map((prescription) => (
                    <Card key={prescription.id}>
                      <CardContent className="p-6">
                        <div className="flex items-start justify-between mb-4">
                          <div>
                            <h4 className="font-semibold">{prescription.name}</h4>
                            <p className="text-sm text-muted-foreground">
                              {prescription.type} • {prescription.dosage}
                            </p>
                          </div>
                          <Badge variant={prescription.taken ? "default" : "outline"}>
                            {prescription.taken ? "Taken" : "Pending"}
                          </Badge>
                        </div>
                        <div className="space-y-2">
                          <p className="text-sm">
                            <strong>Instructions:</strong> {prescription.notes}
                          </p>
                          <p className="text-sm text-muted-foreground">
                            <strong>Duration:</strong> {prescription.start_date} to {prescription.end_date}
                          </p>
                        </div>
                      </CardContent>
                    </Card>
                  ))
                )}
              </div>
            </TabsContent>

            <TabsContent value="progress" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <TrendingUp className="h-5 w-5" />
                    Progress Timeline
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid gap-4">
                    {patient.progress.length === 0 ? (
                      <div className="text-center py-8">
                        <p className="text-muted-foreground">No progress entries recorded yet.</p>
                      </div>
                    ) : (
                      patient.progress
                        .slice()
                        .reverse()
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
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </ProtectedRoute>
  )
}
