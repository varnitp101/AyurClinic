"use client"

import { useEffect } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Leaf, Users, Calendar, BookOpen, Heart, Shield } from "lucide-react"
import { initializeMockData } from "@/lib/mock-data"

export default function HomePage() {
  useEffect(() => {
    initializeMockData()
  }, [])

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-accent/10 to-secondary/20">
      {/* Header */}
      <header className="border-b bg-card/80 backdrop-blur-sm sticky top-0 z-50 shadow-sm">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="p-2 rounded-full bg-primary/10">
                <Leaf className="h-8 w-8 text-primary" />
              </div>
              <h1 className="text-2xl font-bold text-foreground">AyurClinic</h1>
            </div>
            <div className="flex items-center gap-4">
              <Link href="/auth">
                <Button variant="outline" className="border-primary/30 hover:bg-primary/5 bg-transparent hover:text-black-700">
                  Login
                </Button>
              </Link>
              <Link href="/auth">
                <Button className="bg-primary hover:bg-primary/90 shadow-md">Sign Up</Button>
              </Link>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="py-20 px-4">
        <div className="container mx-auto text-center max-w-4xl">
          <div className="mb-8">
            <h2 className="text-5xl font-bold text-foreground mb-6 text-balance">
              Traditional Ayurvedic Healthcare
              <span className="text-primary block mt-2 bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
                Made Modern
              </span>
            </h2>
            <p className="text-xl text-muted-foreground mb-8 text-pretty max-w-2xl mx-auto">
              Comprehensive digital platform connecting Ayurvedic practitioners with patients, featuring personalized
              treatment plans, dosha assessment, and holistic wellness tracking.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-12">
            <Link href="/auth">
              <Button
                size="lg"
                className="text-lg px-8 py-6 bg-primary hover:bg-primary/90 shadow-lg hover:shadow-xl transition-all duration-300"
              >
                Access Your Portal
              </Button>
            </Link>
            
          </div>

          {/* Feature Cards */}
          <div className="grid md:grid-cols-3 gap-6 mt-16">
            <Card className="border-2 border-primary/20 hover:border-primary/40 transition-all duration-300 bg-gradient-to-br from-card to-accent/5 hover:shadow-lg">
              <CardHeader>
                <div className="p-3 rounded-full bg-primary/10 w-fit mx-auto mb-4">
                  <Users className="h-12 w-12 text-primary" />
                </div>
                <CardTitle className="text-foreground">Patient Management</CardTitle>
                <CardDescription className="text-muted-foreground">
                  Comprehensive patient profiles with dosha assessment, case history, and progress tracking
                </CardDescription>
              </CardHeader>
            </Card>

            <Card className="border-2 border-secondary/30 hover:border-secondary/50 transition-all duration-300 bg-gradient-to-br from-card to-secondary/5 hover:shadow-lg">
              <CardHeader>
                <div className="p-3 rounded-full bg-secondary/20 w-fit mx-auto mb-4">
                  <Heart className="h-12 w-12 text-secondary-foreground" />
                </div>
                <CardTitle className="text-foreground">Holistic Treatment</CardTitle>
                <CardDescription className="text-muted-foreground">
                  Personalized prescriptions, dietary recommendations, and Panchakarma therapy planning
                </CardDescription>
              </CardHeader>
            </Card>

            <Card className="border-2 border-accent/30 hover:border-accent/50 transition-all duration-300 bg-gradient-to-br from-card to-accent/5 hover:shadow-lg">
              <CardHeader>
                <div className="p-3 rounded-full bg-accent/20 w-fit mx-auto mb-4">
                  <BookOpen className="h-12 w-12 text-accent-foreground" />
                </div>
                <CardTitle className="text-foreground">Ayurvedic Knowledge</CardTitle>
                <CardDescription className="text-muted-foreground">
                  Extensive database of medicines, therapies, and food properties based on traditional texts
                </CardDescription>
              </CardHeader>
            </Card>
          </div>
        </div>
      </section>

      {/* About Section */}
      <section className="py-16 px-4 bg-gradient-to-r from-muted/30 via-accent/10 to-secondary/10">
        <div className="container mx-auto max-w-4xl">
          <div className="text-center mb-12">
            <h3 className="text-3xl font-bold text-foreground mb-4">Bridging Ancient Wisdom with Modern Technology</h3>
            <p className="text-lg text-muted-foreground text-pretty">
              Our platform empowers Ayurvedic practitioners to deliver personalized care while helping patients actively
              participate in their wellness journey through traditional healing methods.
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-8">
            <Card className="border-primary/20 bg-gradient-to-br from-card to-primary/5 hover:shadow-lg transition-all duration-300">
              <CardHeader>
                <div className="flex items-center gap-3 mb-2">
                  <div className="p-2 rounded-full bg-primary/10">
                    <Shield className="h-8 w-8 text-primary" />
                  </div>
                  <CardTitle className="text-foreground">For Doctors</CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2 text-muted-foreground">
                  <li>• Complete patient assessment tools</li>
                  <li>• Dosha analysis and diagnosis support</li>
                  <li>• Prescription and treatment planning</li>
                  <li>• Progress monitoring and follow-ups</li>
                  <li>• Extensive medicine and therapy database</li>
                </ul>
              </CardContent>
            </Card>

            <Card className="border-secondary/30 bg-gradient-to-br from-card to-secondary/5 hover:shadow-lg transition-all duration-300">
              <CardHeader>
                <div className="flex items-center gap-3 mb-2">
                  <div className="p-2 rounded-full bg-secondary/20">
                    <Calendar className="h-8 w-8 text-secondary-foreground" />
                  </div>
                  <CardTitle className="text-foreground">For Patients</CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2 text-muted-foreground">
                  <li>• Personal wellness dashboard</li>
                  <li>• Customized diet and lifestyle plans</li>
                  <li>• Prescription tracking and reminders</li>
                  <li>• Progress visualization and reporting</li>
                  <li>• Ayurvedic food and medicine guide</li>
                </ul>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-primary/20 bg-gradient-to-r from-card to-accent/5 py-12 px-4">
        <div className="container mx-auto text-center">
          <div className="flex items-center justify-center gap-2 mb-4">
            <div className="p-2 rounded-full bg-primary/10">
              <Leaf className="h-6 w-6 text-primary" />
            </div>
            <span className="text-lg font-semibold text-foreground">AyurClinic</span>
          </div>
          <p className="text-muted-foreground mb-4">Traditional Ayurvedic Healthcare Made Modern</p>
          <p className="text-sm text-muted-foreground">
            © 2025 AyurClinic. All rights reserved. Built with care for holistic wellness.
          </p>
        </div>
      </footer>
    </div>
  )
}
