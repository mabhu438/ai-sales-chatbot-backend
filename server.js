import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { GoogleGenAI } from "@google/genai";

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
});

app.post("/chat", async (req, res) => {
  const { message } = req.body;

  let retries = 3;

  while (retries > 0) {
    try {
      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: message,
      });

      return res.json({
        reply: response.text,
      });

    } catch (error) {

      if (error.status === 503 && retries > 1) {
        console.log("Gemini busy... retrying");
        await new Promise(resolve => setTimeout(resolve, 2000));
        retries--;
      } else {
        console.error(error);

        return res.status(500).json({
          reply: "Gemini is currently busy. Please try again in a few seconds."
        });
      }
    }
  }
});
app.listen(process.env.PORT, () => {
    console.log("Server Running");
});