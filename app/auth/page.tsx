"use client"

import type React from "react"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/lib/auth-context"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Leaf, User, Stethoscope, ArrowLeft, Loader2, Zap } from "lucide-react"
import Link from "next/link"
import { useToast } from "@/hooks/use-toast"

export default function AuthPage() {
  const [selectedRole, setSelectedRole] = useState<"doctor" | "patient" | null>(null)
  const [activeTab, setActiveTab] = useState("login")
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState("")

  const { login, signup } = useAuth()
  const router = useRouter()
  const { toast } = useToast()

  const handleDemoLogin = async (role: "doctor" | "patient") => {
    setIsSubmitting(true)
    setError("")

    try {
      const demoCredentials = {
        doctor: { email: "demo.doctor@ayurclinic.com", password: "doctor123" },
        patient: { email: "ravi.kumar@email.com", password: "patient123" },
      }

      const { email, password } = demoCredentials[role]
      const success = await login(email, password, role)

      if (success) {
        toast({
          title: "Demo login successful",
          description: `Welcome to the demo! Redirecting to your ${role} dashboard.`,
        })
        router.push(role === "doctor" ? "/doctor" : "/patient")
      } else {
        setError("Demo login failed. Please try again.")
      }
    } catch (err) {
      setError("Demo login failed. Please try again.")
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleLogin = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (!selectedRole) return

    setIsSubmitting(true)
    setError("")

    const formData = new FormData(e.currentTarget)
    const email = formData.get("email") as string
    const password = formData.get("password") as string

    // Basic validation
    if (!email || !password) {
      setError("Please fill in all fields")
      setIsSubmitting(false)
      return
    }

    if (password.length < 6) {
      setError("Password must be at least 6 characters")
      setIsSubmitting(false)
      return
    }

    try {
      const success = await login(email, password, selectedRole)
      if (success) {
        toast({
          title: "Login successful",
          description: `Welcome back! Redirecting to your ${selectedRole} dashboard.`,
        })
        router.push(selectedRole === "doctor" ? "/doctor" : "/patient")
      } else {
        setError("Invalid credentials. Try doctor123 or patient123 as password.")
      }
    } catch (err) {
      setError("Login failed. Please try again.")
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleSignup = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (!selectedRole) return

    setIsSubmitting(true)
    setError("")

    const formData = new FormData(e.currentTarget)
    const name = formData.get("name") as string
    const email = formData.get("email") as string
    const password = formData.get("password") as string
    const confirmPassword = formData.get("confirmPassword") as string
    const doctorId = formData.get("doctorId") as string | null
    const batchNumber = formData.get("batchNumber") as string | null

    // Basic validation
    if (!name || !email || !password || !confirmPassword) {
      setError("Please fill in all fields")
      setIsSubmitting(false)
      return
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match")
      setIsSubmitting(false)
      return
    }

    if (password.length < 6) {
      setError("Password must be at least 6 characters")
      setIsSubmitting(false)
      return
    }

    // Require doctor linkage for patient signup
    const options =
      selectedRole === "patient"
        ? {
            doctorId: (doctorId || "").trim(),
            batchNumber: (batchNumber || "").trim(),
          }
        : undefined

    if (selectedRole === "patient" && (!options?.doctorId || !options?.batchNumber)) {
      setError("Please enter your Doctor ID and Batch Number (provided by your doctor).")
      setIsSubmitting(false)
      return
    }

    try {
      const success = await signup(name, email, password, selectedRole, options)
      if (success) {
        toast({
          title: "Account created successfully",
          description: `Welcome to AyurClinic! Redirecting to your ${selectedRole} dashboard.`,
        })
        router.push(selectedRole === "doctor" ? "/doctor" : "/patient")
      } else {
        setError(
          selectedRole === "patient"
            ? "Signup failed. Verify your Doctor ID and Batch Number."
            : "Account creation failed. Email may already exist.",
        )
      }
    } catch (err) {
      setError("Signup failed. Please try again.")
    } finally {
      setIsSubmitting(false)
    }
  }

  if (!selectedRole) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-background to-muted/20 flex items-center justify-center p-4">
        <div className="w-full max-w-4xl">
          {/* Header */}
          <div className="text-center mb-8">
            <Link href="/" className="inline-flex items-center gap-2 text-primary hover:text-primary/80 mb-4">
              <ArrowLeft className="h-4 w-4" />
              Back to Home
            </Link>
            <div className="flex items-center justify-center gap-2 mb-4">
              <Leaf className="h-8 w-8 text-primary" />
              <h1 className="text-3xl font-bold text-foreground">AyurClinic</h1>
            </div>
            <p className="text-lg text-muted-foreground">Choose your role to continue</p>
          </div>

          {/* Role Selection */}
          <div className="grid md:grid-cols-2 gap-6 max-w-2xl mx-auto">
            <Card
              className="cursor-pointer border-2 hover:border-primary/50 transition-all hover:shadow-lg"
              onClick={() => setSelectedRole("doctor")}
            >
              <CardHeader className="text-center pb-4">
                <div className="mx-auto mb-4 p-4 bg-primary/10 rounded-full w-fit">
                  <Stethoscope className="h-12 w-12 text-primary" />
                </div>
                <CardTitle className="text-2xl">Doctor</CardTitle>
                <CardDescription className="text-base">
                  Access patient management, diagnosis tools, and treatment planning
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="text-sm text-muted-foreground space-y-2">
                  <li>• Manage patient records</li>
                  <li>• Dosha assessment tools</li>
                  <li>• Prescription management</li>
                  <li>• Treatment planning</li>
                  <li>• Progress monitoring</li>
                </ul>
              </CardContent>
            </Card>

            <Card
              className="cursor-pointer border-2 hover:border-primary/50 transition-all hover:shadow-lg"
              onClick={() => setSelectedRole("patient")}
            >
              <CardHeader className="text-center pb-4">
                <div className="mx-auto mb-4 p-4 bg-primary/10 rounded-full w-fit">
                  <User className="h-12 w-12 text-primary" />
                </div>
                <CardTitle className="text-2xl">Patient</CardTitle>
                <CardDescription className="text-base">
                  Track your wellness journey and access personalized care plans
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="text-sm text-muted-foreground space-y-2">
                  <li>• Personal wellness dashboard</li>
                  <li>• Diet and lifestyle plans</li>
                  <li>• Prescription tracking</li>
                  <li>• Progress visualization</li>
                  <li>• Ayurvedic knowledge base</li>
                </ul>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-muted/20 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Header */}
        <div className="text-center mb-8">
          <button
            onClick={() => setSelectedRole(null)}
            className="inline-flex items-center gap-2 text-primary hover:text-primary/80 mb-4"
          >
            <ArrowLeft className="h-4 w-4" />
            Change Role
          </button>
          <div className="flex items-center justify-center gap-2 mb-4">
            <Leaf className="h-8 w-8 text-primary" />
            <h1 className="text-2xl font-bold text-foreground">AyurClinic</h1>
          </div>
          <div className="flex items-center justify-center gap-2 mb-2">
            {selectedRole === "doctor" ? (
              <Stethoscope className="h-5 w-5 text-primary" />
            ) : (
              <User className="h-5 w-5 text-primary" />
            )}
            <p className="text-lg text-muted-foreground capitalize">{selectedRole} Access</p>
          </div>
        </div>

        {/* Demo Login Button */}
        <div className="mb-6">
          <Button
            onClick={() => handleDemoLogin(selectedRole)}
            disabled={isSubmitting}
            className="w-full bg-gradient-to-r from-primary to-primary/80 hover:from-primary/90 hover:to-primary/70"
            size="lg"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Logging in...
              </>
            ) : (
              <>
                <Zap className="mr-2 h-4 w-4" />
                Demo Login - Try Now!
              </>
            )}
          </Button>
          <p className="text-center text-xs text-muted-foreground mt-2">One-click access to explore the platform</p>
        </div>

        <div className="relative mb-6">
          <div className="absolute inset-0 flex items-center">
            <span className="w-full border-t" />
          </div>
          <div className="relative flex justify-center text-xs uppercase">
            <span className="bg-background px-2 text-muted-foreground">Or continue with</span>
          </div>
        </div>

        {/* Auth Forms */}
        <Card>
          <CardHeader>
            <CardTitle>Welcome {selectedRole === "doctor" ? "Doctor" : "Patient"}</CardTitle>
            <CardDescription>
              {activeTab === "login" ? "Sign in to your account to continue" : "Create a new account to get started"}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Tabs value={activeTab} onValueChange={setActiveTab}>
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="login">Login</TabsTrigger>
                <TabsTrigger value="signup">Sign Up</TabsTrigger>
              </TabsList>

              <TabsContent value="login" className="space-y-4 mt-6">
                <form onSubmit={handleLogin} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="email">Email</Label>
                    <Input
                      id="email"
                      name="email"
                      type="email"
                      placeholder="Enter your email"
                      required
                      disabled={isSubmitting}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="password">Password</Label>
                    <Input
                      id="password"
                      name="password"
                      type="password"
                      placeholder="Enter your password"
                      required
                      disabled={isSubmitting}
                    />
                  </div>

                  {error && (
                    <Alert variant="destructive">
                      <AlertDescription>{error}</AlertDescription>
                    </Alert>
                  )}

                  <Button type="submit" className="w-full" disabled={isSubmitting}>
                    {isSubmitting ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Signing in...
                      </>
                    ) : (
                      "Sign In"
                    )}
                  </Button>
                </form>

                <div className="text-center text-sm text-muted-foreground">
                  <p>Demo credentials:</p>
                  <p>Password: {selectedRole}123</p>
                  <p>Use any email for {selectedRole}s in the system</p>
                </div>
              </TabsContent>

              <TabsContent value="signup" className="space-y-4 mt-6">
                <form onSubmit={handleSignup} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="name">Full Name</Label>
                    <Input
                      id="name"
                      name="name"
                      type="text"
                      placeholder="Enter your full name"
                      required
                      disabled={isSubmitting}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="email">Email</Label>
                    <Input
                      id="email"
                      name="email"
                      type="email"
                      placeholder="Enter your email"
                      required
                      disabled={isSubmitting}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="password">Password</Label>
                    <Input
                      id="password"
                      name="password"
                      type="password"
                      placeholder="Create a password"
                      required
                      disabled={isSubmitting}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="confirmPassword">Confirm Password</Label>
                    <Input
                      id="confirmPassword"
                      name="confirmPassword"
                      type="password"
                      placeholder="Confirm your password"
                      required
                      disabled={isSubmitting}
                    />
                  </div>
                  {selectedRole === "patient" && (
                    <>
                      <div className="space-y-2">
                        <Label htmlFor="doctorId">Doctor ID</Label>
                        <Input
                          id="doctorId"
                          name="doctorId"
                          type="text"
                          placeholder="Enter your assigned Doctor ID (e.g., d1)"
                          required
                          disabled={isSubmitting}
                          aria-describedby="doctorIdHelp"
                        />
                        <p id="doctorIdHelp" className="text-xs text-muted-foreground">
                          Ask your doctor for your Doctor ID.
                        </p>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="batchNumber">Batch Number</Label>
                        <Input
                          id="batchNumber"
                          name="batchNumber"
                          type="text"
                          placeholder="Enter your Batch Number (e.g., B1)"
                          required
                          disabled={isSubmitting}
                          aria-describedby="batchHelp"
                        />
                        <p id="batchHelp" className="text-xs text-muted-foreground">
                          Provided by your doctor. Used to group patients by treatment batch.
                        </p>
                      </div>
                    </>
                  )}

                  {error && (
                    <Alert variant="destructive">
                      <AlertDescription>{error}</AlertDescription>
                    </Alert>
                  )}

                  <Button type="submit" className="w-full" disabled={isSubmitting}>
                    {isSubmitting ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Creating account...
                      </>
                    ) : (
                      "Create Account"
                    )}
                  </Button>
                </form>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
