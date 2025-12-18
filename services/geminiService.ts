
import { GoogleGenAI, Type, Modality } from "@google/genai";
import { ImaginaryManual } from "../types";
import { decode, decodeAudioData } from "../utils/audioUtils";

const API_KEY = process.env.API_KEY || "";

export const generateManual = async (imageBase64: string): Promise<ImaginaryManual> => {
  const ai = new GoogleGenAI({ apiKey: API_KEY });
  
  const prompt = `Analise cuidadosamente a imagem enviada. Identifique o elemento principal ou a atmosfera da imagem (por exemplo: uma sombra, uma nuvem, uma poça d’água, o vento, o silêncio, a luz, o vazio). 
  Crie um "Manual de Uso" fictício para esse elemento em português. 
  Não descreva a imagem de forma literal. Trate o elemento como se fosse um objeto real.
  Siga rigorosamente este formato JSON.`;

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: [
      {
        parts: [
          { inlineData: { data: imageBase64, mimeType: "image/jpeg" } },
          { text: prompt }
        ]
      }
    ],
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING, description: "Título criativo do manual" },
          purpose: { type: Type.STRING, description: "Para que o elemento serve" },
          steps: { 
            type: Type.ARRAY, 
            items: { type: Type.STRING },
            description: "2 a 3 passos de como usar"
          },
          warnings: { 
            type: Type.ARRAY, 
            items: { type: Type.STRING },
            description: "Avisos ou cuidados importantes"
          },
          note: { type: Type.STRING, description: "Nota final poética ou humorística" }
        },
        required: ["title", "purpose", "steps", "warnings", "note"]
      }
    }
  });

  return JSON.parse(response.text || "{}");
};

export const speakManual = async (manual: ImaginaryManual) => {
  const ai = new GoogleGenAI({ apiKey: API_KEY });
  const textToSpeak = `Manual: ${manual.title}. Finalidade: ${manual.purpose}. Como usar: ${manual.steps.join(". ")}. Avisos: ${manual.warnings.join(". ")}. Nota final: ${manual.note}`;

  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash-preview-tts",
    contents: [{ parts: [{ text: `Diga de forma calma e poética: ${textToSpeak}` }] }],
    config: {
      responseModalities: [Modality.AUDIO],
      speechConfig: {
        voiceConfig: {
          prebuiltVoiceConfig: { voiceName: 'Kore' },
        },
      },
    },
  });

  const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
  if (base64Audio) {
    const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
    const audioBuffer = await decodeAudioData(
      decode(base64Audio),
      audioContext,
      24000,
      1
    );
    const source = audioContext.createBufferSource();
    source.buffer = audioBuffer;
    source.connect(audioContext.destination);
    source.start();
  }
};
