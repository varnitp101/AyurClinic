"use client"

import { useState, useEffect } from "react"
import { useAuth } from "@/lib/auth-context"
import { type Patient, getFromLocalStorage } from "@/lib/mock-data"
import ProtectedRoute from "@/components/protected-route"
import NavigationHeader from "@/components/navigation-header"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Users, Plus, Search, Calendar, TrendingUp, Activity, Eye, Stethoscope } from "lucide-react"
import Link from "next/link"
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select"

export default function DoctorDashboard() {
  const { user } = useAuth()
  const [patients, setPatients] = useState<Patient[]>([])
  const [searchTerm, setSearchTerm] = useState("")
  const [filterDosha, setFilterDosha] = useState<string>("all")
  const [batchFilter, setBatchFilter] = useState<string>("all")

  useEffect(() => {
    const loadedPatients = getFromLocalStorage("ayur_patients") || []
    setPatients(loadedPatients)
  }, [])

  const doctorPatients = patients.filter((p) => p.doctorId === user?.id)

  const batchOptions = Array.from(new Set(doctorPatients.map((p) => p.batchNumber).filter(Boolean))) as string[]

  const filteredPatients = doctorPatients.filter((patient) => {
    const matchesSearch =
      patient.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      patient.diagnosis.toLowerCase().includes(searchTerm.toLowerCase())

    const matchesDosha = filterDosha === "all" || patient.vikriti.toLowerCase().includes(filterDosha.toLowerCase())

    const matchesBatch = batchFilter === "all" || patient.batchNumber === batchFilter

    return matchesSearch && matchesDosha && matchesBatch
  })

  const getProgressPercentage = (patient: Patient) => {
    if (patient.progress.length === 0) return 0
    const latestProgress = patient.progress[patient.progress.length - 1]
    return latestProgress.score
  }

  const getDoshaColor = (dosha: string) => {
    if (dosha.toLowerCase().includes("vata")) return "bg-blue-100 text-blue-800"
    if (dosha.toLowerCase().includes("pitta")) return "bg-red-100 text-red-800"
    if (dosha.toLowerCase().includes("kapha")) return "bg-green-100 text-green-800"
    return "bg-gray-100 text-gray-800"
  }

  const getNextAppointment = (patient: Patient) => {
    const upcoming = patient.appointments
      .filter((apt) => apt.status === "scheduled")
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
    return upcoming[0]
  }

  return (
    <ProtectedRoute requiredRole="doctor">
      <div className="min-h-screen bg-background">
        <NavigationHeader title="Doctor Dashboard" subtitle={`Welcome back, ${user?.name}`} />

        <div className="container mx-auto px-4 py-8">
          {/* Stats Overview */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Patients</CardTitle>
                <Users className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{doctorPatients.length}</div>
                <p className="text-xs text-muted-foreground">Active cases</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Today's Appointments</CardTitle>
                <Calendar className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {doctorPatients.reduce((count, patient) => {
                    const today = new Date().toISOString().split("T")[0]
                    const todayAppointments = patient.appointments.filter(
                      (apt) => apt.date === today && apt.status === "scheduled",
                    )
                    return count + todayAppointments.length
                  }, 0)}
                </div>
                <p className="text-xs text-muted-foreground">Scheduled consultations</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Avg Progress</CardTitle>
                <TrendingUp className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {doctorPatients.length > 0
                    ? Math.round(
                        doctorPatients.reduce((sum, p) => sum + getProgressPercentage(p), 0) / doctorPatients.length,
                      )
                    : 0}
                  %
                </div>
                <p className="text-xs text-muted-foreground">Patient improvement</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Active Treatments</CardTitle>
                <Activity className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {doctorPatients.reduce((count, patient) => count + patient.prescriptions.length, 0)}
                </div>
                <p className="text-xs text-muted-foreground">Ongoing prescriptions</p>
              </CardContent>
            </Card>
          </div>

          {/* Actions and Filters */}
          <div className="flex flex-col sm:flex-row gap-4 mb-6">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
                <Input
                  placeholder="Search patients by name or diagnosis..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                  aria-label="Search patients"
                />
              </div>
            </div>

            <div className="flex gap-2">
              <Button
                variant={filterDosha === "all" ? "default" : "outline"}
                size="sm"
                onClick={() => setFilterDosha("all")}
              >
                All
              </Button>
              <Button
                variant={filterDosha === "vata" ? "default" : "outline"}
                size="sm"
                onClick={() => setFilterDosha("vata")}
              >
                Vata
              </Button>
              <Button
                variant={filterDosha === "pitta" ? "default" : "outline"}
                size="sm"
                onClick={() => setFilterDosha("pitta")}
              >
                Pitta
              </Button>
              <Button
                variant={filterDosha === "kapha" ? "default" : "outline"}
                size="sm"
                onClick={() => setFilterDosha("kapha")}
              >
                Kapha
              </Button>
            </div>

            <div className="min-w-[180px]">
              <Select value={batchFilter} onValueChange={setBatchFilter}>
                <SelectTrigger aria-label="Filter by batch">
                  <SelectValue placeholder="Batch" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Batches</SelectItem>
                  {batchOptions.map((b) => (
                    <SelectItem key={b} value={b}>
                      {b}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <Link href="/doctor/add-patient">
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                Add Patient
              </Button>
            </Link>
          </div>

          {/* Patient List */}
          <div className="grid gap-4">
            {filteredPatients.length === 0 ? (
              <Card>
                <CardContent className="flex flex-col items-center justify-center py-12">
                  <Users className="h-12 w-12 text-muted-foreground mb-4" />
                  <h3 className="text-lg font-semibold mb-2">No patients found</h3>
                  <p className="text-muted-foreground text-center mb-4">
                    {searchTerm || batchFilter !== "all" || filterDosha !== "all"
                      ? "Try adjusting your search or filters"
                      : "Start by adding your first patient"}
                  </p>
                  {!searchTerm && batchFilter === "all" && filterDosha === "all" && (
                    <Link href="/doctor/add-patient">
                      <Button>
                        <Plus className="h-4 w-4 mr-2" />
                        Add First Patient
                      </Button>
                    </Link>
                  )}
                </CardContent>
              </Card>
            ) : (
              filteredPatients.map((patient) => {
                const progress = getProgressPercentage(patient)
                const nextAppointment = getNextAppointment(patient)
                const isLinkedToMe = patient.doctorId === user?.id

                return (
                  <Card key={patient.id} className="hover:shadow-md transition-shadow">
                    <CardContent className="p-6">
                      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                        <div className="flex-1">
                          <div className="flex items-start justify-between mb-2">
                            <div>
                              <h3 className="text-lg font-semibold">{patient.name}</h3>
                              <p className="text-sm text-muted-foreground">
                                Age {patient.age} • {patient.email}
                              </p>
                              <p className="text-xs mt-1">
                                <span className="text-muted-foreground">Batch:</span>{" "}
                                <span className="font-medium">{isLinkedToMe ? patient.batchNumber || "—" : "—"}</span>{" "}
                                <span className="ml-2 text-muted-foreground">
                                  {isLinkedToMe ? "(Assigned to you)" : "(Unassigned to you)"}
                                </span>
                              </p>
                            </div>
                            <div className="flex gap-2">
                              <Badge className={getDoshaColor(patient.vikriti)}>{patient.vikriti}</Badge>
                            </div>
                          </div>

                          <p className="text-sm text-muted-foreground mb-3">
                            <strong>Diagnosis:</strong> {patient.diagnosis || "Pending assessment"}
                          </p>

                          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <div>
                              <p className="text-xs text-muted-foreground mb-1">Progress</p>
                              <div className="flex items-center gap-2">
                                <Progress value={progress} className="flex-1" />
                                <span className="text-sm font-medium">{progress}%</span>
                              </div>
                            </div>

                            <div>
                              <p className="text-xs text-muted-foreground mb-1">Dosha Scores</p>
                              <div className="text-sm">
                                V:{patient.dosha_scores.vata} P:{patient.dosha_scores.pitta} K:
                                {patient.dosha_scores.kapha}
                              </div>
                            </div>

                            <div>
                              <p className="text-xs text-muted-foreground mb-1">Next Appointment</p>
                              <div className="text-sm">
                                {nextAppointment
                                  ? `${nextAppointment.date} at ${nextAppointment.time}`
                                  : "Not scheduled"}
                              </div>
                            </div>
                          </div>
                        </div>

                        <div className="flex gap-2">
                          <Link href={`/doctor/patient/${patient.id}`}>
                            <Button variant="outline" size="sm">
                              <Eye className="h-4 w-4 mr-2" />
                              View Profile
                            </Button>
                          </Link>
                          <Link href={`/doctor/checkup/${patient.id}`}>
                            <Button size="sm">
                              <Stethoscope className="h-4 w-4 mr-2" />
                              Start Check-up
                            </Button>
                          </Link>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                )
              })
            )}
          </div>
        </div>
      </div>
    </ProtectedRoute>
  )
}
