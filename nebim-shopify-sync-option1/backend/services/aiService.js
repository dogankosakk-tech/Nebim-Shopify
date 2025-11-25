const OpenAI = require("openai");
const logger = require("./logger");

let client = null;

function getClient(){
  if (client) return client;
  if (!process.env.OPENAI_API_KEY || process.env.OPENAI_API_KEY === "DUMMY_KEY"){
    logger.warn("OPENAI_API_KEY missing or dummy; AI descriptions will return placeholder text.");
    return null;
  }
  client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
  return client;
}

async function generateDescription(product){
  const cli = getClient();
  if (!cli){
    return `Wholesale fashion item ${product.URUN_KODU} in ${product.RENK || "mixed color"} and size ${product.BEDEN || ""}. Ideal for boutiques looking for fresh new-season stock.`;
  }

  const prompt = `
You are writing a short, SEO-friendly English product description for a WHOLESALE FASHION BOUTIQUE buyer.
Keep it under 80 words, friendly but professional.

Use this data:
- Brand: ${product.MARKA || "-"}
- Type: ${product.TUR || "-"}
- Code: ${product.URUN_KODU}
- Color: ${product.RENK || "-"}
- Size: ${product.BEDEN || "-"}
- Fabric / details: ${product.DETAY || "-"}

Focus on why this item is good for multi-piece boutique buying (sell-through, trends, easy styling).
`;

  const resp = await cli.chat.completions.create({
    model: "gpt-4.1-mini",
    messages: [
      { role:"system", content:"You write concise, clear B2B product copy for fashion wholesalers."},
      { role:"user", content: prompt }
    ]
  });

  return resp.choices[0].message.content.trim();
}

module.exports = { generateDescription };