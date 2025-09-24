"use client"

import type React from "react"
import { createContext, useContext, useState, useEffect } from "react"
import { type Doctor, type Patient, getFromLocalStorage, saveToLocalStorage } from "./mock-data"

interface User {
  id: string
  name: string
  email: string
  role: "doctor" | "patient"
  data: Doctor | Patient
}

interface AuthContextType {
  user: User | null
  login: (email: string, password: string, role: "doctor" | "patient") => Promise<boolean>
  signup: (
    name: string,
    email: string,
    password: string,
    role: "doctor" | "patient",
    options?: { doctorId?: string; batchNumber?: string }, // added
  ) => Promise<boolean>
  logout: () => void
  isLoading: boolean
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider")
  }
  return context
}

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    // Check for existing session
    const savedUser = getFromLocalStorage("ayur_current_user")
    if (savedUser) {
      setUser(savedUser)
    }
    setIsLoading(false)
  }, [])

  const login = async (email: string, password: string, role: "doctor" | "patient"): Promise<boolean> => {
    setIsLoading(true)

    // Simulate API call delay
    await new Promise((resolve) => setTimeout(resolve, 1000))

    try {
      if (role === "doctor") {
        const doctors = getFromLocalStorage("ayur_doctors") || []
        const doctor = doctors.find((d: Doctor) => d.email === email)

        if (doctor && password === "doctor123") {
          // Mock password validation
          const userData: User = {
            id: doctor.id,
            name: doctor.name,
            email: doctor.email,
            role: "doctor",
            data: doctor,
          }
          setUser(userData)
          saveToLocalStorage("ayur_current_user", userData)
          return true
        }
      } else {
        const patients = getFromLocalStorage("ayur_patients") || []
        const patient = patients.find((p: Patient) => p.email === email)

        if (patient && password === "patient123") {
          // Mock password validation
          const userData: User = {
            id: patient.id,
            name: patient.name,
            email: patient.email,
            role: "patient",
            data: patient,
          }
          setUser(userData)
          saveToLocalStorage("ayur_current_user", userData)
          return true
        }
      }

      return false
    } finally {
      setIsLoading(false)
    }
  }

  const signup = async (
    name: string,
    email: string,
    password: string,
    role: "doctor" | "patient",
    options?: { doctorId?: string; batchNumber?: string }, // added
  ): Promise<boolean> => {
    setIsLoading(true)

    // Simulate API call delay
    await new Promise((resolve) => setTimeout(resolve, 1000))

    try {
      if (role === "doctor") {
        const doctors = getFromLocalStorage("ayur_doctors") || []
        const existingDoctor = doctors.find((d: Doctor) => d.email === email)

        if (!existingDoctor) {
          const newDoctor: Doctor = {
            id: `d${Date.now()}`,
            name,
            email,
            speciality: "General Practice",
            batches: [], // Initialize batches array
          }

          doctors.push(newDoctor)
          saveToLocalStorage("ayur_doctors", doctors)

          const userData: User = {
            id: newDoctor.id,
            name: newDoctor.name,
            email: newDoctor.email,
            role: "doctor",
            data: newDoctor,
          }
          setUser(userData)
          saveToLocalStorage("ayur_current_user", userData)
          return true
        }
      } else {
        const patients = getFromLocalStorage("ayur_patients") || []
        const existingPatient = patients.find((p: Patient) => p.email === email)

        if (!existingPatient) {
          // Validate doctorId and batchNumber against existing doctors
          const doctors: Doctor[] = getFromLocalStorage("ayur_doctors") || []
          const doctor = doctors.find((d: Doctor) => d.id === (options?.doctorId || "").trim())

          if (!doctor) {
            return false // invalid doctor
          }
          const batch = (options?.batchNumber || "").trim()
          const isValidBatch = Array.isArray(doctor.batches) && doctor.batches?.includes(batch)

          if (!isValidBatch) {
            return false // invalid batch for that doctor
          }

          const newPatient: Patient = {
            id: `p${Date.now()}`,
            name,
            email,
            age: 30,
            phone: "",
            prakriti: "Not assessed",
            vikriti: "Not assessed",
            dosha_scores: { vata: 0, pitta: 0, kapha: 0 },
            diagnosis: "",
            prescriptions: [],
            progress: [],
            appointments: [],
            case_history: {
              chief_complaint: "",
              history_of_present_illness: "",
              past_medical_history: "",
              family_history: "",
              lifestyle: {
                diet: "",
                exercise: "",
                sleep: "",
                stress_level: 5,
              },
              mental_health: {
                mood: "",
                anxiety_level: 5,
                depression_level: 5,
              },
            },
            physical_exam: {
              nadi_pariksha: {
                vata: 0,
                pitta: 0,
                kapha: 0,
                notes: "",
              },
              jihva_pariksha: {
                color: "",
                coating: "",
                texture: "",
                notes: "",
              },
              netra_pariksha: {
                color: "",
                clarity: "",
                discharge: false,
                notes: "",
              },
              general_appearance: "",
              vital_signs: {
                blood_pressure: "",
                pulse_rate: 0,
                temperature: 0,
                weight: 0,
                height: 0,
              },
            },
            // added linkage
            doctorId: doctor.id,
            batchNumber: batch,
          }

          patients.push(newPatient)
          saveToLocalStorage("ayur_patients", patients)

          const userData: User = {
            id: newPatient.id,
            name: newPatient.name,
            email: newPatient.email,
            role: "patient",
            data: newPatient,
          }
          setUser(userData)
          saveToLocalStorage("ayur_current_user", userData)
          return true
        }
      }

      return false
    } finally {
      setIsLoading(false)
    }
  }

  const logout = () => {
    setUser(null)
    localStorage.removeItem("ayur_current_user")
  }

  return <AuthContext.Provider value={{ user, login, signup, logout, isLoading }}>{children}</AuthContext.Provider>
}
