"use client"

import { useState, useEffect } from "react"
import { useAuth } from "@/lib/auth-context"
import { type Patient, type Food, type Doctor, getFromLocalStorage } from "@/lib/mock-data"
import ProtectedRoute from "@/components/protected-route"
import NavigationHeader from "@/components/navigation-header"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Heart, Calendar, TrendingUp, Pill, Apple, BookOpen, CheckCircle, Clock, AlertCircle } from "lucide-react"
import { LineChart, Line, XAxis, YAxis, CartesianGrid } from "recharts"
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"

export default function PatientDashboard() {
  const { user } = useAuth()
  const [patientData, setPatientData] = useState<Patient | null>(null)
  const [foods, setFoods] = useState<Food[]>([])
  const [doctors, setDoctors] = useState<Doctor[]>([]) // added

  useEffect(() => {
    if (user) {
      const patients = getFromLocalStorage("ayur_patients") || []
      const currentPatient = patients.find((p: Patient) => p.id === user.id)
      setPatientData(currentPatient || null)

      const loadedFoods = getFromLocalStorage("ayur_foods") || []
      setFoods(loadedFoods)

      const loadedDoctors = getFromLocalStorage("ayur_doctors") || [] // added
      setDoctors(loadedDoctors) // added
    }
  }, [user])

  if (!patientData) {
    return (
      <ProtectedRoute requiredRole="patient">
        <div className="min-h-screen bg-background">
          <NavigationHeader title="Patient Dashboard" subtitle="Loading your wellness data..." />
          <div className="container mx-auto px-4 py-8">
            <div className="text-center">
              <p className="text-muted-foreground">Loading your health information...</p>
            </div>
          </div>
        </div>
      </ProtectedRoute>
    )
  }

  const latestProgress = patientData.progress[patientData.progress.length - 1]
  const progressPercentage = latestProgress?.score || 0

  const nextAppointment = patientData.appointments
    .filter((apt) => apt.status === "scheduled")
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())[0]

  const activePrescriptions = patientData.prescriptions.filter((p) => {
    const endDate = new Date(p.end_date)
    const today = new Date()
    return endDate >= today
  })

  const getDoshaColor = (dosha: string) => {
    if (dosha.toLowerCase().includes("vata")) return "bg-blue-100 text-blue-800"
    if (dosha.toLowerCase().includes("pitta")) return "bg-red-100 text-red-800"
    if (dosha.toLowerCase().includes("kapha")) return "bg-green-100 text-green-800"
    return "bg-gray-100 text-gray-800"
  }

  const mockDietPlan = [
    {
      time: "6:00 AM",
      meal: "Morning Drink",
      items: ["Warm water with lemon", "Ginger tea"],
      pathya: true,
    },
    {
      time: "8:00 AM",
      meal: "Breakfast",
      items: ["Oats porridge", "Almonds", "Fresh fruits"],
      pathya: true,
    },
    {
      time: "12:00 PM",
      meal: "Lunch",
      items: ["Brown rice", "Dal", "Vegetables", "Buttermilk"],
      pathya: true,
    },
    {
      time: "4:00 PM",
      meal: "Snack",
      items: ["Herbal tea", "Dates"],
      pathya: true,
    },
    {
      time: "7:00 PM",
      meal: "Dinner",
      items: ["Quinoa", "Steamed vegetables", "Soup"],
      pathya: true,
    },
  ]

  const assignedDoctor = doctors.find((doctor) => doctor.id === patientData.doctorId)

  return (
    <ProtectedRoute requiredRole="patient">
      <div className="min-h-screen bg-background">
        <NavigationHeader title="Wellness Dashboard" subtitle={`Welcome, ${user?.name}`} />

        <div className="container mx-auto px-4 py-8">
          {/* Welcome Section */}
          <div className="mb-8">
            <Card className="bg-gradient-to-r from-primary/10 to-primary/5 border-primary/20">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-2xl font-bold text-foreground mb-2">Your Wellness Journey</h2>
                    <p className="text-muted-foreground mb-2">
                      Current Progress: {progressPercentage}% • Prakriti: {patientData.prakriti} • Vikriti:{" "}
                      {patientData.vikriti}
                    </p>
                    <p className="text-sm text-muted-foreground mb-4">
                      Assigned Doctor <span className="font-medium">{assignedDoctor?.name || "Not assigned"}</span>
                      {" • "}Doctor ID: <span className="font-medium">{patientData.doctorId || "—"}</span>
                      {" • "}Batch: <span className="font-medium">{patientData.batchNumber || "Not assigned"}</span>
                    </p>
                    <div className="flex items-center gap-4">
                      <Badge className={getDoshaColor(patientData.vikriti)}>{patientData.vikriti}</Badge>
                      {nextAppointment && (
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <Calendar className="h-4 w-4" />
                          Next appointment: {nextAppointment.date} at {nextAppointment.time}
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-3xl font-bold text-primary mb-2">{progressPercentage}%</div>
                    <Progress value={progressPercentage} className="w-32" />
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Main Content Tabs */}
          <Tabs defaultValue="overview" className="space-y-6">
            <TabsList className="grid w-full grid-cols-5">
              <TabsTrigger value="overview">Overview</TabsTrigger>
              <TabsTrigger value="diet">Diet Plan</TabsTrigger>
              <TabsTrigger value="prescriptions">Prescriptions</TabsTrigger>
              <TabsTrigger value="progress">Progress</TabsTrigger>
              <TabsTrigger value="food-wiki">Food Wiki</TabsTrigger>
            </TabsList>

            <TabsContent value="overview" className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Health Stats */}
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Active Prescriptions</CardTitle>
                    <Pill className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">{activePrescriptions.length}</div>
                    <p className="text-xs text-muted-foreground">Ongoing treatments</p>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Wellness Score</CardTitle>
                    <Heart className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">{progressPercentage}%</div>
                    <p className="text-xs text-muted-foreground">Overall improvement</p>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Days in Treatment</CardTitle>
                    <Calendar className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">
                      {patientData.progress.length > 0
                        ? Math.ceil(
                            (new Date().getTime() - new Date(patientData.progress[0].date).getTime()) /
                              (1000 * 60 * 60 * 24),
                          )
                        : 0}
                    </div>
                    <p className="text-xs text-muted-foreground">Treatment duration</p>
                  </CardContent>
                </Card>
              </div>

              {/* Current Diagnosis */}
              <Card>
                <CardHeader>
                  <CardTitle>Current Health Status</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div>
                      <h4 className="font-medium mb-2">Primary Diagnosis</h4>
                      <p className="text-muted-foreground">{patientData.diagnosis || "Assessment pending"}</p>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div>
                        <h5 className="font-medium text-sm mb-1">Dosha Scores</h5>
                        <div className="text-sm text-muted-foreground">
                          Vata: {patientData.dosha_scores.vata}/10 • Pitta: {patientData.dosha_scores.pitta}/10 • Kapha:{" "}
                          {patientData.dosha_scores.kapha}/10
                        </div>
                      </div>
                      <div>
                        <h5 className="font-medium text-sm mb-1">Constitution</h5>
                        <div className="text-sm text-muted-foreground">Prakriti: {patientData.prakriti}</div>
                      </div>
                      <div>
                        <h5 className="font-medium text-sm mb-1">Current Imbalance</h5>
                        <div className="text-sm text-muted-foreground">Vikriti: {patientData.vikriti}</div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Recent Progress */}
              {latestProgress && (
                <Card>
                  <CardHeader>
                    <CardTitle>Latest Progress Update</CardTitle>
                    <CardDescription>{latestProgress.date}</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <TrendingUp className="h-4 w-4 text-primary" />
                        <span className="font-medium">Progress Score: {latestProgress.score}%</span>
                      </div>
                      {latestProgress.symptoms.length > 0 && (
                        <div>
                          <p className="text-sm font-medium mb-1">Current Symptoms:</p>
                          <div className="flex flex-wrap gap-1">
                            {latestProgress.symptoms.map((symptom, index) => (
                              <Badge key={index} variant="outline">
                                {symptom}
                              </Badge>
                            ))}
                          </div>
                        </div>
                      )}
                      {latestProgress.notes && (
                        <div>
                          <p className="text-sm font-medium mb-1">Notes:</p>
                          <p className="text-sm text-muted-foreground">{latestProgress.notes}</p>
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              )}
            </TabsContent>

            <TabsContent value="diet" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Apple className="h-5 w-5" />
                    Today's Diet Plan
                  </CardTitle>
                  <CardDescription>
                    Personalized meal plan based on your dosha and current health status
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {mockDietPlan.map((meal, index) => (
                      <div key={index} className="flex items-start gap-4 p-4 border rounded-lg">
                        <div className="text-sm font-medium text-muted-foreground min-w-[80px]">{meal.time}</div>
                        <div className="flex-1">
                          <h4 className="font-medium mb-2">{meal.meal}</h4>
                          <div className="flex flex-wrap gap-2 mb-2">
                            {meal.items.map((item, itemIndex) => (
                              <Badge key={itemIndex} variant={meal.pathya ? "default" : "destructive"}>
                                {item}
                              </Badge>
                            ))}
                          </div>
                          <div className="flex items-center gap-2 text-xs">
                            {meal.pathya ? (
                              <>
                                <CheckCircle className="h-3 w-3 text-green-600" />
                                <span className="text-green-600">Pathya (Beneficial)</span>
                              </>
                            ) : (
                              <>
                                <AlertCircle className="h-3 w-3 text-red-600" />
                                <span className="text-red-600">Apathya (Avoid)</span>
                              </>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Dietary Guidelines</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <h4 className="font-medium text-green-600 mb-3 flex items-center gap-2">
                        <CheckCircle className="h-4 w-4" />
                        Recommended (Pathya)
                      </h4>
                      <ul className="space-y-1 text-sm text-muted-foreground">
                        <li>• Warm, cooked foods</li>
                        <li>• Fresh seasonal fruits</li>
                        <li>• Whole grains and legumes</li>
                        <li>• Herbal teas and warm water</li>
                        <li>• Regular meal times</li>
                      </ul>
                    </div>
                    <div>
                      <h4 className="font-medium text-red-600 mb-3 flex items-center gap-2">
                        <AlertCircle className="h-4 w-4" />
                        Avoid (Apathya)
                      </h4>
                      <ul className="space-y-1 text-sm text-muted-foreground">
                        <li>• Cold and frozen foods</li>
                        <li>• Processed and packaged items</li>
                        <li>• Excessive spicy or oily foods</li>
                        <li>• Late night eating</li>
                        <li>• Irregular meal patterns</li>
                      </ul>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="prescriptions" className="space-y-6">
              <div className="grid gap-4">
                {activePrescriptions.length === 0 ? (
                  <Card>
                    <CardContent className="flex flex-col items-center justify-center py-12">
                      <Pill className="h-12 w-12 text-muted-foreground mb-4" />
                      <h3 className="text-lg font-semibold mb-2">No Active Prescriptions</h3>
                      <p className="text-muted-foreground text-center">
                        You don't have any active prescriptions at the moment.
                      </p>
                    </CardContent>
                  </Card>
                ) : (
                  activePrescriptions.map((prescription) => (
                    <Card key={prescription.id}>
                      <CardContent className="p-6">
                        <div className="flex items-start justify-between mb-4">
                          <div>
                            <h3 className="text-lg font-semibold">{prescription.name}</h3>
                            <p className="text-sm text-muted-foreground">
                              {prescription.type} • {prescription.dosage}
                            </p>
                          </div>
                          <Badge variant={prescription.taken ? "default" : "outline"}>
                            {prescription.taken ? "Taken Today" : "Pending"}
                          </Badge>
                        </div>

                        <div className="space-y-2 mb-4">
                          <p className="text-sm">
                            <strong>Instructions:</strong> {prescription.notes}
                          </p>
                          <p className="text-sm text-muted-foreground">
                            <strong>Duration:</strong> {prescription.start_date} to {prescription.end_date}
                          </p>
                        </div>

                        <div className="flex items-center gap-2">
                          <Button
                            size="sm"
                            variant={prescription.taken ? "outline" : "default"}
                            onClick={() => {
                              // Toggle taken status
                              const patients = getFromLocalStorage("ayur_patients") || []
                              const updatedPatients = patients.map((p: Patient) => {
                                if (p.id === patientData.id) {
                                  return {
                                    ...p,
                                    prescriptions: p.prescriptions.map((pr) =>
                                      pr.id === prescription.id ? { ...pr, taken: !pr.taken } : pr,
                                    ),
                                  }
                                }
                                return p
                              })
                              // Save and update local state
                              // This would normally trigger a re-render
                            }}
                          >
                            {prescription.taken ? (
                              <>
                                <CheckCircle className="h-4 w-4 mr-2" />
                                Taken
                              </>
                            ) : (
                              <>
                                <Clock className="h-4 w-4 mr-2" />
                                Mark as Taken
                              </>
                            )}
                          </Button>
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
                    Progress Over Time
                  </CardTitle>
                  <CardDescription>Track your wellness journey and improvement</CardDescription>
                </CardHeader>
                <CardContent>
                  {patientData.progress.length > 0 ? (
                    <ChartContainer
                      aria-label="Your progress over time"
                      config={{
                        progress: {
                          label: "Improvement (%)",
                          color: "hsl(142 45% 35%)", // herbal green
                        },
                      }}
                      className="h-64"
                    >
                      <LineChart data={patientData.progress} margin={{ left: 12, right: 12 }}>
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
                    </ChartContainer>
                  ) : (
                    <div className="text-center py-8">
                      <p className="text-muted-foreground">No progress data available yet.</p>
                    </div>
                  )}
                </CardContent>
              </Card>

              <div className="grid gap-4">
                {patientData.progress
                  .slice()
                  .reverse()
                  .map((entry, index) => (
                    <Card key={index}>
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
                  ))}
              </div>
            </TabsContent>

            <TabsContent value="food-wiki" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <BookOpen className="h-5 w-5" />
                    Ayurvedic Food Guide
                  </CardTitle>
                  <CardDescription>Learn about food properties and their effects on your dosha</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid gap-4">
                    {foods.map((food) => (
                      <Card key={food.id} className="border-l-4 border-l-primary/20">
                        <CardContent className="p-4">
                          <div className="flex items-start justify-between mb-3">
                            <div>
                              <h4 className="font-semibold">{food.name}</h4>
                              <p className="text-sm text-muted-foreground">{food.category}</p>
                            </div>
                            <Badge variant="outline">{food.properties.rasa}</Badge>
                          </div>

                          <p className="text-sm text-muted-foreground mb-3">{food.description}</p>

                          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                            <div>
                              <h5 className="font-medium mb-1">Properties</h5>
                              <p>Rasa: {food.properties.rasa}</p>
                              <p>Virya: {food.properties.virya}</p>
                              <p>Vipaka: {food.properties.vipaka}</p>
                            </div>
                            <div>
                              <h5 className="font-medium mb-1">Dosha Effects</h5>
                              <div className="space-y-1">
                                <div className="flex items-center gap-2">
                                  <span>Vata:</span>
                                  <Badge
                                    variant="outline"
                                    className={
                                      food.dosha_effects.vata === "decrease"
                                        ? "text-green-600"
                                        : food.dosha_effects.vata === "increase"
                                          ? "text-red-600"
                                          : "text-gray-600"
                                    }
                                  >
                                    {food.dosha_effects.vata}
                                  </Badge>
                                </div>
                                <div className="flex items-center gap-2">
                                  <span>Pitta:</span>
                                  <Badge
                                    variant="outline"
                                    className={
                                      food.dosha_effects.pitta === "decrease"
                                        ? "text-green-600"
                                        : food.dosha_effects.pitta === "increase"
                                          ? "text-red-600"
                                          : "text-gray-600"
                                    }
                                  >
                                    {food.dosha_effects.pitta}
                                  </Badge>
                                </div>
                                <div className="flex items-center gap-2">
                                  <span>Kapha:</span>
                                  <Badge
                                    variant="outline"
                                    className={
                                      food.dosha_effects.kapha === "decrease"
                                        ? "text-green-600"
                                        : food.dosha_effects.kapha === "increase"
                                          ? "text-red-600"
                                          : "text-gray-600"
                                    }
                                  >
                                    {food.dosha_effects.kapha}
                                  </Badge>
                                </div>
                              </div>
                            </div>
                            <div>
                              <h5 className="font-medium mb-1">Recommendations</h5>
                              {food.pathya_for.length > 0 && (
                                <div className="mb-2">
                                  <p className="text-green-600 font-medium">Good for:</p>
                                  <p>{food.pathya_for.join(", ")}</p>
                                </div>
                              )}
                              {food.apathya_for.length > 0 && (
                                <div>
                                  <p className="text-red-600 font-medium">Avoid in:</p>
                                  <p>{food.apathya_for.join(", ")}</p>
                                </div>
                              )}
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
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
