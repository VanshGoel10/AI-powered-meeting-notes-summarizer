import express from "express";
import cors from "cors";
import multer from "multer";
import fs from "fs";
import path from "path";
import dotenv from "dotenv";
import axios from "axios";
import nodemailer from "nodemailer";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 8000;
const ALLOWED_ORIGIN = process.env.ALLOWED_ORIGIN || "*";

app.use(cors({ origin: ALLOWED_ORIGIN, credentials: true }));
app.use(express.json({ limit: "2mb" }));

// ===== File Upload (text transcripts) =====
const upload = multer({ storage: multer.memoryStorage() });
app.post("/api/upload", upload.single("file"), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ error: "No file uploaded" });
    const text = req.file.buffer.toString("utf-8");
    return res.json({ transcript: text });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ error: "Failed to process file" });
  }
});

// ===== Summarize =====
app.post("/api/summarize", async (req, res) => {
  try {
    const { transcript, prompt } = req.body;
    if (!transcript) return res.status(400).json({ error: "transcript is required" });
    const userPrompt = prompt && prompt.trim().length ? prompt.trim() : "Summarize the following meeting transcript into concise bullet points with action items and owners.";

    const provider = (process.env.MODEL_PROVIDER || "openai").toLowerCase();

    let apiURL, headers, body;
    if (provider === "groq") {
      apiURL = "https://api.groq.com/openai/v1/chat/completions";
      headers = { "Authorization": `Bearer ${process.env.GROQ_API_KEY}`, "Content-Type": "application/json" };
      body = {
        model: "llama-3.1-8b-instant",   // or try "llama-3.3-70b-versatile"
        messages: [
          { role: "system", content: userPrompt },
          { role: "user", content: transcript }
        ],
        temperature: 0.2
      };

    } else {
      apiURL = "https://api.openai.com/v1/chat/completions";
      headers = { "Authorization": `Bearer ${process.env.OPENAI_API_KEY}`, "Content-Type": "application/json" };
      body = {
        model: "gpt-4o-mini",
        messages: [
          { role: "system", content: userPrompt },
          { role: "user", content: transcript }
        ],
        temperature: 0.2
      };
    }

    const response = await axios.post(apiURL, body, { headers });
    const summary = response?.data?.choices?.[0]?.message?.content || "";
    return res.json({ summary });
  } catch (e) {
    console.error(e?.response?.data || e.message);
    return res.status(500).json({ error: "Failed to generate summary", details: e?.response?.data || e.message });
  }
});

// ===== Send Email =====
app.post("/api/send-email", async (req, res) => {
  try {
    const { recipients, subject, summary } = req.body;
    if (!recipients || !summary) return res.status(400).json({ error: "recipients and summary are required" });

    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
      }
    });

    await transporter.verify();

    await transporter.sendMail({
      from: process.env.EMAIL_USER,
      to: recipients, // string like "a@x.com,b@y.com"
      subject: subject || "Meeting Summary",
      text: summary
    });

    return res.json({ ok: true, message: "Email sent" });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ error: "Failed to send email", details: e.message });
  }
});

app.get("/", (_req, res) => res.send("Meeting Notes AI Backend is running."));

app.listen(PORT, () => console.log(`Server listening on http://localhost:${PORT}`));
