import express from "express";
import fs from "fs";
import OpenAI from "openai";

const app = express();
app.use(express.json());

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

app.post("/ask", async (req, res) => {
  const question = req.body.question;

  try {
    // 1. Get AI text
    const ai = await openai.responses.create({
      model: "gpt-4o-mini",
      input: question
    });

    const text = ai.output[0].content[0].text;

    // 2. Convert to speech
    const tts = await openai.audio.speech.create({
      model: "gpt-4o-mini-tts",
      voice: "alloy",
      input: text
    });

    const buffer = Buffer.from(await tts.arrayBuffer());
    fs.writeFileSync("audio.mp3", buffer);

    res.json({
      audio: "https://ai-voice-w5f1.onrender.com/audio.mp3"
    });

  } catch (err) {
    console.error(err);
    res.status(500).send("error");
  }
});

app.use(express.static("./"));

app.listen(3000, () => {
  console.log("Server running");
});
