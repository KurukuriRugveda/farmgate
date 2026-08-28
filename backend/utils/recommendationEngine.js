const { GoogleGenAI } = require('@google/genai');

// Initialize Gemini client (fails gracefully if no key is provided yet)
let ai = null;
if (process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== 'your_gemini_api_key_here') {
  ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
}

/**
 * Core Rule-Based Engine combined with AI Explainability
 */
const generateRecommendation = async (offerPrice, lot, distanceKm = 50) => {
  const currentMarketDemand = 'High'; 
  const transportCostPerKm = 2;
  // If transport is available from the farmer, they might bear the cost, otherwise buyer bears it. 
  // Let's assume total transport cost reduces net profit if farmer pays.
  const totalTransportCost = lot.transportAvailable ? (distanceKm * transportCostPerKm) : 0;

  const expectedPrice = lot.expectedPrice;
  const netOffer = offerPrice - totalTransportCost;
  const ratio = netOffer / expectedPrice;
  const percentageDifference = ((offerPrice - expectedPrice) / expectedPrice) * 100;

  let decision = '';
  let ruleReason = '';
  let suggestedCounter = null;

  if (ratio >= 0.95) {
    decision = '🟢 ACCEPT';
    ruleReason = `Net offer (₹${netOffer}) is very close to or above your expected price (₹${expectedPrice}). Demand is ${currentMarketDemand}.`;
  } else if (ratio >= 0.80 && currentMarketDemand === 'High') {
    if (lot.storageAvailable) {
      decision = '🟣 STORE & WAIT';
      ruleReason = `Market demand is High, and you have storage available. It is recommended to STORE AND SELL LATER rather than accepting a low offer.`;
    } else {
      decision = '🟡 NEGOTIATE';
      suggestedCounter = Math.round(expectedPrice * 0.95);
      ruleReason = `Net offer (₹${netOffer}) is somewhat low, but market demand is High. You have leverage to counter-offer.`;
    }
  } else {
    decision = '🔴 REJECT / WAIT';
    ruleReason = `Net offer (₹${netOffer}) is significantly below your expected price.`;
  }

  // AI Explainability Generation
  let aiExplanation = "Please add your GEMINI_API_KEY in the backend/.env file to see AI-generated explanations.";
  
  if (ai) {
    try {
      const prompt = `You are an expert agricultural advisor.
A farmer received an offer of ₹${offerPrice} (expected ₹${expectedPrice}).
The system decision is: "${decision}".
The internal logic reason is: "${ruleReason}".
Explain this to the farmer in 2 encouraging sentences. Highlight the market demand and whether they should counter or wait.`;

      const response = await ai.models.generateContent({
        model: 'gemini-3.6-flash',
        contents: prompt
      });
      aiExplanation = response.text;
    } catch (error) {
      console.error("AI Generation Error:", error.message);
      aiExplanation = "Our AI advisor is currently unavailable, but our core rules recommend this decision.";
    }
  }

  return {
    decision,
    ruleReason,
    aiExplanation,
    percentageDifference: percentageDifference.toFixed(1),
    suggestedCounter,
    dataContext: { offerPrice, expectedPrice, netOffer, currentMarketDemand, totalTransportCost }
  };
};

module.exports = { generateRecommendation };
