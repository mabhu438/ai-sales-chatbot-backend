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
  try {
    const { message } = req.body;

    let response;

    for (let i = 0; i < 3; i++) {
      try {
        response = await ai.models.generateContent({
          model: "gemini-2.5-flash",
          contents: message,
        });
        break;
      } catch (err) {
        if (err.status === 503 && i < 2) {
          console.log("Retrying...");
          await new Promise(resolve => setTimeout(resolve, 2000));
        } else {
          throw err;
        }
      }
    }

    res.json({
      reply: response.text,
    });

  } catch (error) {
    console.error(error);

    res.status(500).json({
      reply: error.message,
    });
  }
});
app.listen(process.env.PORT, () => {
    console.log("Server Running");
});