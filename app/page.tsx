import { MedicalAnalyzer } from "@/components/medical-analyzer"

export default function Home() {
  return (
    <main className="min-h-screen bg-background">
      <div className="container mx-auto py-8">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-foreground mb-4">Medical PDF Analyzer</h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Upload medical documents for AI-powered analysis and insights. Extract key information and receive
            intelligent suggestions.
          </p>
        </div>
        <MedicalAnalyzer />
      </div>
    </main>
  )
}
