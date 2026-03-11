const express = require("express");
const cors = require("cors");

const app = express();

app.use(cors());
app.use(express.json());

// password protection
const PASSWORD = "1234";

// GROQ API KEY
const API_KEY = process.env.API_KEY;

app.post("/ask", async (req, res) => {

    try {

        const { question, password, type } = req.body;

        if (password !== PASSWORD) {
            return res.status(403).send("Unauthorized");
        }

        let prompt = "";

        // ================= CODING =================
        if (type === "coding") {

            prompt = `
You are an expert competitive programmer.

Solve the problem carefully.

IMPORTANT RULES:

1. If the question already provides HEADER or FOOTER code,
return ONLY the missing middle logic.

2. If the question does NOT provide header/footer,
return FULL C program including:

#include <stdio.h>
int main()

3. Do NOT include explanation.

4. Do NOT include comments.

5. Return ONLY code.

Problem:
${question}
`;

        }

        // ================= MCQ =================
        if (type === "mcq") {

            prompt = `
Answer the MCQ.

Return ONLY the correct option text.

No explanation.
No extra words.

Question:
${question}
`;

        }

        // ================= API CALL =================

        const response = await fetch(
            "https://api.groq.com/openai/v1/chat/completions",
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${API_KEY}`
                },
                body: JSON.stringify({
                    model: "llama-3.3-70b-versatile",
                    messages: [
                        { role: "user", content: prompt }
                    ],
                    temperature: 0.2
                })
            }
        );

        const data = await response.json();

        let output =
            data?.choices?.[0]?.message?.content || "";

        // remove ``` blocks
        output = output
            .replace(/```[\s\S]*?```/g, (m) =>
                m.replace(/```[a-z]*/i, "").replace(/```/, "")
            )
            .trim();

        console.log("AI OUTPUT:", output);

        res.json({ answer: output });

    } catch (err) {

        console.error("Server Error:", err);

        res.status(500).send("Server Error");
    }

});

// render / cloud port support
const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log("Server running on port " + PORT);
});