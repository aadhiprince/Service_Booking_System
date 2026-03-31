const aiService = require('./ai.service');
const R = require('../../utils/response');

/**
 * POST /api/ai/ask
 * Body: { query: string }
 */
const askAssistant = async (req, res, next) => {
  try {
    const { query } = req.body;
    if (!query) return R.error(res, 'Query is required', 400);

    // Call the Gemini service with query + authenticated userId
    const data = await aiService.askAssistant(query, req.user?.id);
    
    return R.success(res, data, 'AI Assistant Response');
  } catch (err) {
    next(err);
  }
};

module.exports = { askAssistant };
