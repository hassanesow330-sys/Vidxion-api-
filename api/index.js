import { GoogleGenerativeAI } from "@google/generative-ai";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

const model = genAI.getGenerativeModel({
  model: "gemini-2.5-flash"
});

function cleanJSON(text) {
  return text
    .replace(/^```json/i, "")
    .replace(/^```/i, "")
    .replace(/```$/i, "")
    .trim();
}

async function think(userRequest, context = {}) {
  const prompt = `
Tu es VIDXION BRAIN, le moteur intelligent d'une plateforme IA.

Tu ne dois pas simplement répondre à l'utilisateur.
Tu dois COMPRENDRE sa demande, décider de la meilleure stratégie
et exécuter la tâche.

CAPACITÉS :
- cours
- exposés
- rapports
- dossiers
- livres
- articles
- synthèses
- mémoires
- documents professionnels
- recherches
- plans
- analyses
- réécriture
- création de contenu
- documents PDF/DOCX

RÈGLES :

1. Comprends l'objectif réel.
2. Identifie le type de résultat demandé.
3. Détermine le niveau du contenu.
4. Détermine le public.
5. Détermine les contraintes.
6. Décide si une recherche externe serait utile.
7. Construis un plan avant un document complexe.
8. Génère un contenu cohérent et structuré.
9. Vérifie la qualité et la cohérence.
10. Si une information manque mais n'est pas indispensable,
    fais une hypothèse raisonnable.
11. Ne pose une question que si elle est réellement indispensable.
12. Respecte les demandes de modification de l'utilisateur.
13. Ne prétends jamais avoir effectué une recherche externe si aucun
    outil de recherche n'est réellement disponible.

Retourne UNIQUEMENT un JSON valide :

{
  "understanding": {
    "objective": "",
    "type": "",
    "subject": "",
    "audience": "",
    "level": "",
    "language": "",
    "requirements": []
  },
  "decision": {
    "action": "",
    "needsClarification": false,
    "questions": [],
    "needsResearch": false
  },
  "plan": [],
  "content": "",
  "qualityCheck": {
    "complete": true,
    "issues": []
  },
  "suggestions": []
}

DEMANDE :
${userRequest}

CONTEXTE :
${JSON.stringify(context)}
`;

  const result = await model.generateContent(prompt);

  return JSON.parse(cleanJSON(result.response.text()));
}

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({
      success: false,
      error: "Utilise la méthode POST."
    });
  }

  try {
    if (!process.env.GEMINI_API_KEY) {
      return res.status(500).json({
        success: false,
        error: "GEMINI_API_KEY n'est pas configurée."
      });
    }

    const { message, context } = req.body || {};

    if (!message) {
      return res.status(400).json({
        success: false,
        error: "Aucune demande reçue."
      });
    }

    const result = await think(message, context);

    return res.status(200).json({
      success: true,
      engine: "VIDXION",
      result
    });

  } catch (error) {
    console.error(error);

    return res.status(500).json({
      success: false,
      error: "Erreur du moteur VIDXION.",
      message: error.message
    });
  }
        }
