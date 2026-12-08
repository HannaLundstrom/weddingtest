export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Endast POST tillåtet' });
  }

  // Hämta datan som skickades från index.html
  const { moduler, vibe } = req.body;

  // Bygg instruktionen (prompten) som styr och begränsar AI:n
  const prompt = `
    Skapa en komplett, stilren och mobilanpassad bröllopshemsida i en enda HTML-fil (med inbäddad CSS i en <style>-tagg).
    Stil och känsla: ${vibe || 'Skandinavisk minimalism'}.
    Inkludera ENDAST följande sektioner: ${moduler.join(', ')}.
    Skriv all text på svenska.
    VIKTIGT: Svara ENDAST med ren HTML-kod. Inga förklaringar och inga markdown-block (som \`\`\`html).
  `;

  try {
    // Anropa Gemini API med din hemliga nyckel
    const apiKey = process.env.GEMINI_API_KEY;
    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`;

    const aiResponse = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }]
      })
    });

    const data = await aiResponse.json();
    let generatedHtml = data.candidates[0].content.parts[0].text;

    // Tvätta bort eventuella markdown-tecken om AI:n råkade ta med dem
    generatedHtml = generatedHtml.replace(/```html|```/g, '').trim();

    // Skicka tillbaka den färdiga koden till index.html
    return res.status(200).json({ html: generatedHtml });

  } catch (error) {
    return res.status(500).json({ error: 'Något gick fel med AI-anropet' });
  }
}