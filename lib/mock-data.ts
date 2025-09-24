export interface Doctor {
  id: string
  name: string
  speciality: string
  email: string
  batches?: string[] // added: list of valid batch numbers for this doctor
}

export interface Patient {
  id: string
  name: string
  age: number
  email: string
  phone: string
  prakriti: string
  vikriti: string
  dosha_scores: {
    vata: number
    pitta: number
    kapha: number
  }
  diagnosis: string
  prescriptions: Prescription[]
  progress: ProgressEntry[]
  appointments: Appointment[]
  case_history: CaseHistory
  physical_exam: PhysicalExam
  doctorId?: string // added: linked doctor id
  batchNumber?: string // added: assigned batch number
}

export interface Prescription {
  id: string
  type: "Kwath" | "Churna" | "Asava" | "Tablet" | "Oil"
  name: string
  dosage: string
  notes: string
  start_date: string
  end_date: string
  taken: boolean
}

export interface ProgressEntry {
  date: string
  score: number
  symptoms: string[]
  notes: string
}

export interface Appointment {
  id: string
  date: string
  time: string
  status: "scheduled" | "done" | "cancelled"
  type: "consultation" | "follow-up" | "therapy"
  notes?: string
}

export interface CaseHistory {
  chief_complaint: string
  history_of_present_illness: string
  past_medical_history: string
  family_history: string
  lifestyle: {
    diet: string
    exercise: string
    sleep: string
    stress_level: number
  }
  mental_health: {
    mood: string
    anxiety_level: number
    depression_level: number
  }
}

export interface PhysicalExam {
  nadi_pariksha: {
    vata: number
    pitta: number
    kapha: number
    notes: string
  }
  jihva_pariksha: {
    color: string
    coating: string
    texture: string
    notes: string
  }
  netra_pariksha: {
    color: string
    clarity: string
    discharge: boolean
    notes: string
  }
  general_appearance: string
  vital_signs: {
    blood_pressure: string
    pulse_rate: number
    temperature: number
    weight: number
    height: number
  }
}

export interface Medicine {
  id: string
  name: string
  form: "Kwath" | "Churna" | "Asava" | "Tablet" | "Oil"
  usage: string
  dosage: string
  contraindications: string[]
  properties: string[]
}

export interface Therapy {
  id: string
  name: string
  description: string
  sessions: number
  duration: string
  contraindications: string[]
  benefits: string[]
}

export interface Food {
  id: string
  name: string
  category: string
  properties: {
    rasa: string // taste
    virya: string // potency
    vipaka: string // post-digestive effect
  }
  dosha_effects: {
    vata: "increase" | "decrease" | "neutral"
    pitta: "increase" | "decrease" | "neutral"
    kapha: "increase" | "decrease" | "neutral"
  }
  pathya_for: string[] // conditions it's good for
  apathya_for: string[] // conditions to avoid
  description: string
}

// Mock data
export const mockDoctors: Doctor[] = [
  {
    id: "d1",
    name: "Dr. Asha Rao",
    speciality: "Kayachikitsa",
    email: "asha.rao@ayurclinic.com",
    batches: ["B1", "B2", "B3"],
  },
  {
    id: "d2",
    name: "Dr. Rajesh Kumar",
    speciality: "Panchakarma",
    email: "rajesh.kumar@ayurclinic.com",
    batches: ["A1", "A2"],
  },
  {
    id: "d3",
    name: "Dr. Priya Sharma",
    speciality: "Rasayana",
    email: "priya.sharma@ayurclinic.com",
    batches: ["K1"],
  },
]

export const mockPatients: Patient[] = [
  {
    id: "p1",
    name: "Ravi Kumar",
    age: 34,
    email: "ravi.kumar@email.com",
    phone: "+91-9876543210",
    prakriti: "Vata-Pitta",
    vikriti: "High Vata",
    dosha_scores: { vata: 7, pitta: 4, kapha: 3 },
    diagnosis: "Chronic indigestion (Amlapitta-like)",
    prescriptions: [
      {
        id: "r1",
        type: "Kwath",
        name: "Trikatu Kwath",
        dosage: "30ml twice daily",
        notes: "Before meals for 21 days",
        start_date: "2025-08-01",
        end_date: "2025-08-22",
        taken: false,
      },
    ],
    progress: [
      { date: "2025-08-01", score: 30, symptoms: ["bloating", "acidity"], notes: "Initial assessment" },
      { date: "2025-09-01", score: 45, symptoms: ["mild bloating"], notes: "Improvement noted" },
    ],
    appointments: [
      { id: "a1", date: "2025-09-10", time: "10:00", status: "done", type: "consultation" },
      { id: "a2", date: "2025-09-30", time: "11:00", status: "scheduled", type: "follow-up" },
    ],
    case_history: {
      chief_complaint: "Chronic indigestion and bloating after meals",
      history_of_present_illness: "Patient reports 6 months of digestive issues",
      past_medical_history: "No significant medical history",
      family_history: "Father has diabetes",
      lifestyle: {
        diet: "Irregular eating habits, spicy food",
        exercise: "Minimal physical activity",
        sleep: "6-7 hours, irregular schedule",
        stress_level: 7,
      },
      mental_health: {
        mood: "Anxious about health",
        anxiety_level: 6,
        depression_level: 3,
      },
    },
    physical_exam: {
      nadi_pariksha: {
        vata: 7,
        pitta: 4,
        kapha: 3,
        notes: "Vata pulse dominant, irregular rhythm",
      },
      jihva_pariksha: {
        color: "Pale pink",
        coating: "White coating",
        texture: "Dry",
        notes: "Indicates digestive weakness",
      },
      netra_pariksha: {
        color: "Clear",
        clarity: "Good",
        discharge: false,
        notes: "No abnormalities",
      },
      general_appearance: "Thin build, appears anxious",
      vital_signs: {
        blood_pressure: "120/80",
        pulse_rate: 78,
        temperature: 98.6,
        weight: 65,
        height: 170,
      },
    },
    doctorId: "d1", // added: linked doctor id
    batchNumber: "B1", // added
  },
  {
    id: "p2",
    name: "Meera Patel",
    age: 28,
    email: "meera.patel@email.com",
    phone: "+91-9876543211",
    prakriti: "Pitta-Kapha",
    vikriti: "Aggravated Pitta",
    dosha_scores: { vata: 3, pitta: 8, kapha: 5 },
    diagnosis: "Skin inflammation (Kushtha)",
    prescriptions: [
      {
        id: "r2",
        type: "Churna",
        name: "Neem Churna",
        dosage: "5g twice daily",
        notes: "With warm water after meals",
        start_date: "2025-08-15",
        end_date: "2025-09-15",
        taken: true,
      },
    ],
    progress: [
      { date: "2025-08-15", score: 25, symptoms: ["skin rash", "itching"], notes: "Acute flare-up" },
      { date: "2025-09-01", score: 60, symptoms: ["mild itching"], notes: "Significant improvement" },
    ],
    appointments: [{ id: "a3", date: "2025-09-15", time: "14:00", status: "scheduled", type: "follow-up" }],
    case_history: {
      chief_complaint: "Recurring skin rashes and inflammation",
      history_of_present_illness: "Skin issues for 3 months, worsening with stress",
      past_medical_history: "Allergic reactions to certain foods",
      family_history: "Mother has skin allergies",
      lifestyle: {
        diet: "Spicy and oily foods",
        exercise: "Regular yoga practice",
        sleep: "7-8 hours, good quality",
        stress_level: 8,
      },
      mental_health: {
        mood: "Frustrated with skin condition",
        anxiety_level: 7,
        depression_level: 4,
      },
    },
    physical_exam: {
      nadi_pariksha: {
        vata: 3,
        pitta: 8,
        kapha: 5,
        notes: "Strong Pitta pulse, rapid and forceful",
      },
      jihva_pariksha: {
        color: "Red",
        coating: "Yellow coating",
        texture: "Moist",
        notes: "Indicates Pitta aggravation",
      },
      netra_pariksha: {
        color: "Slightly red",
        clarity: "Good",
        discharge: false,
        notes: "Mild inflammation",
      },
      general_appearance: "Medium build, visible skin inflammation",
      vital_signs: {
        blood_pressure: "118/75",
        pulse_rate: 82,
        temperature: 99.1,
        weight: 58,
        height: 162,
      },
    },
    doctorId: "d2", // added: linked doctor id
    batchNumber: "A2", // added
  },
]

export const mockMedicines: Medicine[] = [
  {
    id: "m1",
    name: "Trikatu",
    form: "Kwath",
    usage: "Digestive stimulant",
    dosage: "30ml twice daily",
    contraindications: ["Hyperacidity", "Pregnancy"],
    properties: ["Ushna", "Tikshna", "Laghu"],
  },
  {
    id: "m2",
    name: "Neem",
    form: "Churna",
    usage: "Blood purifier, skin disorders",
    dosage: "5g twice daily",
    contraindications: ["Pregnancy", "Low blood sugar"],
    properties: ["Sheeta", "Tikta", "Kashaya"],
  },
  {
    id: "m3",
    name: "Ashwagandha",
    form: "Churna",
    usage: "Stress relief, immunity booster",
    dosage: "3g with milk at bedtime",
    contraindications: ["Hyperthyroidism", "Auto-immune conditions"],
    properties: ["Ushna", "Madhura", "Balya"],
  },
]

export const mockTherapies: Therapy[] = [
  {
    id: "t1",
    name: "Virechana",
    description: "Purgation therapy for Pitta disorders",
    sessions: 3,
    duration: "7 days",
    contraindications: ["Pregnancy", "Severe weakness", "Heart conditions"],
    benefits: ["Detoxification", "Pitta balance", "Skin health"],
  },
  {
    id: "t2",
    name: "Basti",
    description: "Medicated enema for Vata disorders",
    sessions: 8,
    duration: "15 days",
    contraindications: ["Pregnancy", "Rectal bleeding", "Severe diarrhea"],
    benefits: ["Vata pacification", "Joint health", "Nervous system support"],
  },
]

export const mockFoods: Food[] = [
  {
    id: "f1",
    name: "Ginger",
    category: "Spice",
    properties: {
      rasa: "Katu (Pungent)",
      virya: "Ushna (Hot)",
      vipaka: "Madhura (Sweet)",
    },
    dosha_effects: {
      vata: "decrease",
      pitta: "increase",
      kapha: "decrease",
    },
    pathya_for: ["Indigestion", "Cold", "Nausea"],
    apathya_for: ["Hyperacidity", "Skin inflammation"],
    description: "Universal digestive aid and anti-inflammatory herb",
  },
  {
    id: "f2",
    name: "Coconut",
    category: "Fruit",
    properties: {
      rasa: "Madhura (Sweet)",
      virya: "Sheeta (Cold)",
      vipaka: "Madhura (Sweet)",
    },
    dosha_effects: {
      vata: "decrease",
      pitta: "decrease",
      kapha: "increase",
    },
    pathya_for: ["Hyperacidity", "Skin disorders", "Urinary issues"],
    apathya_for: ["Obesity", "High cholesterol"],
    description: "Cooling and nourishing, good for Pitta constitution",
  },
]

// Local storage utilities
export const saveToLocalStorage = (key: string, data: any) => {
  if (typeof window !== "undefined") {
    localStorage.setItem(key, JSON.stringify(data))
  }
}

export const getFromLocalStorage = (key: string) => {
  if (typeof window !== "undefined") {
    const data = localStorage.getItem(key)
    return data ? JSON.parse(data) : null
  }
  return null
}

// Initialize mock data in localStorage
export const initializeMockData = () => {
  if (typeof window === "undefined") return

  // Load existing or defaults
  const doctors: Doctor[] = getFromLocalStorage("ayur_doctors") ?? mockDoctors
  const patients: Patient[] = getFromLocalStorage("ayur_patients") ?? mockPatients

  // Ensure doctor d1 exists and includes batch "b1"
  let d1Index = doctors.findIndex((d) => d.id === "d1")
  if (d1Index === -1) {
    doctors.push({
      id: "d1",
      name: "Dr. Asha Rao",
      speciality: "Kayachikitsa",
      email: "asha.rao@ayurclinic.com",
      batches: ["b1"], // seeded lowercase as requested
    })
    d1Index = doctors.length - 1
  } else {
    const batches = doctors[d1Index].batches ?? []
    if (!batches.includes("b1")) {
      doctors[d1Index].batches = [...batches, "b1"]
    }
  }

  // Demo patients linked to doctor d1, batch "b1" (only add if missing)
  const demoPatients: Patient[] = [
    {
      id: "pb1-1",
      name: "Arjun Mehta",
      age: 31,
      email: "arjun.mehta@example.com",
      phone: "+91-9000000001",
      prakriti: "Vata-Pitta",
      vikriti: "Aggravated Vata",
      dosha_scores: { vata: 6, pitta: 4, kapha: 3 },
      diagnosis: "Functional dyspepsia",
      prescriptions: [
        {
          id: "r-b1-1",
          type: "Kwath",
          name: "Jeerakadi Kwath",
          dosage: "30ml twice daily",
          notes: "After meals",
          start_date: "2025-09-01",
          end_date: "2025-09-21",
          taken: false,
        },
      ],
      progress: [
        { date: "2025-09-01", score: 35, symptoms: ["bloating"], notes: "Initial" },
        { date: "2025-09-10", score: 48, symptoms: ["mild bloating"], notes: "Improving" },
      ],
      appointments: [{ id: "a-b1-1", date: "2025-09-20", time: "10:30", status: "scheduled", type: "follow-up" }],
      case_history: {
        chief_complaint: "Bloating and post-prandial fullness",
        history_of_present_illness: "3 months intermittent symptoms",
        past_medical_history: "Unremarkable",
        family_history: "Mother with gastritis",
        lifestyle: { diet: "Irregular meals", exercise: "Light jogging", sleep: "7h", stress_level: 6 },
        mental_health: { mood: "Neutral", anxiety_level: 3, depression_level: 1 },
      },
      physical_exam: {
        nadi_pariksha: { vata: 6, pitta: 4, kapha: 3, notes: "Vata dominant" },
        jihva_pariksha: { color: "Pale pink", coating: "Thin white", texture: "Slightly dry", notes: "" },
        netra_pariksha: { color: "Clear", clarity: "Good", discharge: false, notes: "" },
        general_appearance: "Thin build",
        vital_signs: { blood_pressure: "118/76", pulse_rate: 76, temperature: 98.6, weight: 63, height: 172 },
      },
      doctorId: "d1",
      batchNumber: "b1",
    },
    {
      id: "pb1-2",
      name: "Neha Singh",
      age: 29,
      email: "neha.singh@example.com",
      phone: "+91-9000000002",
      prakriti: "Pitta-Kapha",
      vikriti: "Mild Pitta aggravation",
      dosha_scores: { vata: 3, pitta: 6, kapha: 4 },
      diagnosis: "Acid peptic symptoms",
      prescriptions: [
        {
          id: "r-b1-2",
          type: "Churna",
          name: "Avipattikar Churna",
          dosage: "3g twice daily",
          notes: "After meals with lukewarm water",
          start_date: "2025-09-02",
          end_date: "2025-09-22",
          taken: true,
        },
      ],
      progress: [
        { date: "2025-09-02", score: 40, symptoms: ["acidity"], notes: "Initial" },
        { date: "2025-09-12", score: 58, symptoms: ["occasional acidity"], notes: "Better" },
      ],
      appointments: [{ id: "a-b1-2", date: "2025-09-22", time: "12:00", status: "scheduled", type: "follow-up" }],
      case_history: {
        chief_complaint: "Acidity and mild burning",
        history_of_present_illness: "2 months, worse with spicy food",
        past_medical_history: "No major issues",
        family_history: "Non-contributory",
        lifestyle: { diet: "Spicy preference", exercise: "Yoga 3x/week", sleep: "7-8h", stress_level: 5 },
        mental_health: { mood: "Upbeat", anxiety_level: 2, depression_level: 1 },
      },
      physical_exam: {
        nadi_pariksha: { vata: 3, pitta: 6, kapha: 4, notes: "Pitta prominent" },
        jihva_pariksha: { color: "Pink-red", coating: "Thin yellow", texture: "Moist", notes: "" },
        netra_pariksha: { color: "Clear", clarity: "Good", discharge: false, notes: "" },
        general_appearance: "Healthy build",
        vital_signs: { blood_pressure: "112/72", pulse_rate: 74, temperature: 98.6, weight: 56, height: 164 },
      },
      doctorId: "d1",
      batchNumber: "b1",
    },
  ]

  const existingIds = new Set(patients.map((p) => p.id))
  demoPatients.forEach((p) => {
    if (!existingIds.has(p.id)) {
      patients.push(p)
    }
  })

  // Persist doctors and patients (merge without removing existing)
  saveToLocalStorage("ayur_doctors", doctors)
  saveToLocalStorage("ayur_patients", patients)

  // Keep existing behavior for other datasets
  if (!localStorage.getItem("ayur_medicines")) {
    saveToLocalStorage("ayur_medicines", mockMedicines)
  }
  if (!localStorage.getItem("ayur_therapies")) {
    saveToLocalStorage("ayur_therapies", mockTherapies)
  }
  if (!localStorage.getItem("ayur_foods")) {
    saveToLocalStorage("ayur_foods", mockFoods)
  }
}
