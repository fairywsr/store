export async function getAIRecommendation(userPrompt, products) {
  const API_KEY = process.env.GEMINI_API_KEY;
  const URL = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${API_KEY}`;

  const geminiPrompt = `
Here is a list of available products:
${JSON.stringify(products, null, 2)}

Based on the following user request, filter and suggest the best matching products:
"${userPrompt}"

Only return the matching products in JSON format.
`;

  console.log("API test:", URL);

  const response = await fetch(URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      contents: [{ parts: [{ text: geminiPrompt }] }],
    }),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data?.error?.message || "Gemini API failed");
  }

  const aiResponseText = data?.candidates?.[0]?.content?.parts?.[0]?.text || "";

  if (!aiResponseText) {
    throw new Error("AI response empty");
  }

  const cleanedText = aiResponseText.replace(/```json|```/g, "").trim();

  try {
    return JSON.parse(cleanedText);
  } catch {
    throw new Error("Failed to parse AI JSON");
  }
}
