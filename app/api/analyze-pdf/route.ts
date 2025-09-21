import { generateText } from "ai"
import { groq } from "@ai-sdk/groq"
import { type NextRequest, NextResponse } from "next/server"

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData()
    const file = formData.get("pdf") as File

    if (!file) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 })
    }

    // Convert PDF to text (simplified - in production use pdf-parse or similar)
    const arrayBuffer = await file.arrayBuffer()
    const extractedText = await extractTextFromPDF(arrayBuffer)

    const analysis = await analyzeWithAI(extractedText)

    return NextResponse.json(analysis)
  } catch (error) {
    console.error("PDF analysis error:", error)
    return NextResponse.json({ error: "Failed to analyze PDF" }, { status: 500 })
  }
}

async function extractTextFromPDF(arrayBuffer: ArrayBuffer): Promise<string> {
  // Placeholder implementation - in production, use pdf-parse or similar library
  // For now, return mock extracted text for demonstration
  return `
    MEDICAL REPORT
    
    Patient: John Doe
    Date: ${new Date().toLocaleDateString()}
    
    Chief Complaint: Patient presents with chest pain and shortness of breath.
    
    Vital Signs:
    - Blood Pressure: 140/90 mmHg
    - Heart Rate: 95 bpm
    - Temperature: 98.6°F
    - Respiratory Rate: 22/min
    
    Physical Examination:
    - General: Alert and oriented, mild distress
    - Cardiovascular: Regular rhythm, no murmurs
    - Respiratory: Clear to auscultation bilaterally
    
    Laboratory Results:
    - Troponin I: 0.8 ng/mL (elevated)
    - CK-MB: 12 ng/mL (elevated)
    - BNP: 450 pg/mL (elevated)
    
    Assessment: Possible acute coronary syndrome
    
    Plan: 
    - Serial cardiac enzymes
    - ECG monitoring
    - Cardiology consultation
    - Aspirin 325mg daily
  `
}

async function analyzeWithAI(text: string) {
  try {
    console.log("[v0] Starting AI analysis with Groq")
    console.log("[v0] API Key exists:", !!process.env.GROQ_API_KEY)
    console.log("[v0] Text length:", text.length)

    const { text: aiAnalysis } = await generateText({
      model: groq("llama-3.1-8b-instant"),
      system: `You are a medical AI assistant. Analyze medical documents and respond ONLY with valid JSON.
      
      IMPORTANT: Your response must be ONLY valid JSON, no other text before or after.
      
      Use this exact structure:
      {
        "keyFindings": ["finding1", "finding2"],
        "medicalSuggestions": ["suggestion1", "suggestion2"], 
        "riskFactors": ["risk1", "risk2"],
        "confidence": 85,
        "criticalAlerts": ["alert1"]
      }
      
      Focus on abnormal values, diagnoses, treatments, and risks.`,
      prompt: `Analyze this medical text and respond with JSON only:\n\n${text}`,
    })

    console.log("[v0] AI response received:", aiAnalysis.substring(0, 200))

    let cleanJson = aiAnalysis.trim()

    // Extract JSON if wrapped in other text
    const jsonMatch = cleanJson.match(/\{[\s\S]*\}/)
    if (jsonMatch) {
      cleanJson = jsonMatch[0]
    }

    let parsedAnalysis
    try {
      parsedAnalysis = JSON.parse(cleanJson)
      console.log("[v0] JSON parsing successful")
    } catch (parseError) {
      console.log("[v0] JSON parsing failed, using fallback")
      parsedAnalysis = {
        keyFindings: ["Analysis completed - see raw response"],
        medicalSuggestions: ["Review full AI analysis below"],
        riskFactors: ["Consult healthcare professional"],
        confidence: 75,
        criticalAlerts: [],
        rawResponse: aiAnalysis, // Include raw response for manual review
      }
    }

    return {
      extractedText: text,
      ...parsedAnalysis,
    }
  } catch (error) {
    console.error("[v0] AI analysis error details:", error)
    console.error("[v0] Error message:", error.message)
    console.error("[v0] Error stack:", error.stack)
    // Fallback to basic analysis if AI fails
    return {
      extractedText: text,
      keyFindings: ["AI analysis temporarily unavailable"],
      medicalSuggestions: ["Please consult with a healthcare professional"],
      riskFactors: ["Unable to assess without AI analysis"],
      confidence: 0,
      criticalAlerts: [`AI service error: ${error.message}`],
    }
  }
}
