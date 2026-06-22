import express from "express"
import cors from "cors"
import dotenv from "dotenv"

dotenv.config()

const app = express()
app.use(cors())
app.use(express.json())

app.post("/api/chat", async (req, res) => {
    const { messages, system } = req.body

    const geminiMessages = messages.map((msg) => ({
        role: msg.role === "assistant" ? "model" : "user",
        parts: [{ text: msg.content }],
    }))

    try {
        const response = await fetch(
            `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${process.env.GEMINI_API_KEY}`,
            {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    system_instruction: { parts: [{ text: system }] },
                    contents: geminiMessages,
                }),
            }
        )
        const data = await response.json()
        console.log("Gemini response:", JSON.stringify(data))
        const reply = data.candidates[0].content.parts[0].text
        res.json({ reply })
    } catch (err) {
        console.error("Error:", err)
        res.status(500).json({ error: "Something went wrong" })
    }
})

app.listen(3001, () => console.log("Backend running on http://localhost:3001"))