const { Router } = require('express');
const ctrl = require('./ai.controller');
const { authenticate } = require('../../middleware/auth');

const router = Router();

// POST /api/ai/ask — Accessible after login to personalize results
router.post('/ask', authenticate, ctrl.askAssistant);

module.exports = router;
