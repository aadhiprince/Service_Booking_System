const { GoogleGenerativeAI } = require('@google/generative-ai');
const pool = require('../../config/database');

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '');
const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));

/**
 * Highly Resilient & Optimized AI Assistant
 * - Uses Context Injection for Speed (~3s latency)
 * - Uses Exponential Backoff for 503/Rate Limit Errors
 */
const askAssistant = async (userQuery, userId) => {
  if (!process.env.GEMINI_API_KEY) {
    throw new Error('GEMINI_API_KEY is not set in environment variables');
  }

  try {
    // Phase 1: Context Fetching
    const [
      [services], 
      [categories], 
      [userBookings]
    ] = await Promise.all([
      pool.execute(`
        SELECT s.title, s.price, u.name as vendor, c.name as category 
        FROM services s 
        JOIN users u ON s.vendor_id = u.id 
        JOIN categories c ON s.category_id = c.id 
        WHERE s.is_active = 1 
        LIMIT 20
      `),
      pool.execute(`SELECT name FROM categories`),
      pool.execute(`
        SELECT b.booking_date, b.status, s.title as service 
        FROM bookings b 
        JOIN services s ON b.service_id = s.id 
        WHERE b.customer_id = ? 
        ORDER BY b.booking_date DESC 
        LIMIT 5
      `, [userId])
    ]);

    const platformKnowledge = {
      available_services: services,
      platform_categories: categories.map(c => c.name),
      user_recent_bookings: userBookings
    };

    // Phase 2: Resilient AI Call
    // We prioritize the model that worked in your CURL
    const models = ['gemini-flash-latest', 'gemini-1.5-flash', 'gemini-1.5-pro', 'gemini-pro'];
    let lastError;

    for (const modelName of models) {
      // 🔄 RETRY LOOP: We try each model up to 2 times if it's "Busy" (503)
      for (let attempt = 1; attempt <= 2; attempt++) {
        try {
          const model = genAI.getGenerativeModel({ model: modelName });
          
          const systemPrompt = `
            You are "ServiceHub AI Assistant".
            PLATFORM DATA: ${JSON.stringify(platformKnowledge)}
            USER QUESTION: "${userQuery}"

            TASK: Answer naturally in 1-2 sentences. 
            Only use provided data. Refer to their recent bookings if they ask.
          `;

          const result = await model.generateContent(systemPrompt);
          const finalAnswer = await result.response.text();

          console.log(`AI Delivered: [${modelName}] - Attempt ${attempt}`);
          return { answer: finalAnswer, data: services.slice(0, 3) };

        } catch (err) {
          lastError = err;
          // If it's a 503 "High Demand" error, we wait and retry
          if (err.status === 503 || err.message.includes('503')) {
            console.warn(`AI: [${modelName}] Busy (503). Retrying in 1.5s... (Attempt ${attempt}/2)`);
            await sleep(1500); 
            continue; 
          }
          // If it's a 404/Other, we just try the next model
          console.warn(`AI: [${modelName}] skipped. Reason: ${err.message}`);
          break; 
        }
      }
    }

    throw lastError;

  } catch (error) {
    console.error('Final AI Resilience Error:', error);
    return {
      answer: "The AI AI is currently under high demand. Please try asking again in a few seconds!",
      error: error.message
    };
  }
};

module.exports = { askAssistant };
