const express = require('express');
const router = express.Router();
const { Job } = require('../database/db');
const validateJob = require('../middleware/validate');

// Red flag keywords list
const redFlags = [
  { keyword: "work from home", message: "Vague work-from-home offer", weight: 15 },
  { keyword: "no experience needed", message: "No experience required — suspicious", weight: 15 },
  { keyword: "earn $", message: "Unrealistic salary promise", weight: 20 },
  { keyword: "weekly payment", message: "Unusual payment method", weight: 15 },
  { keyword: "send your details", message: "Asking personal details upfront", weight: 20 },
  { keyword: "bank account", message: "Asking for bank information", weight: 25 },
  { keyword: "guaranteed job", message: "Job guarantee is a red flag", weight: 20 },
  { keyword: "limited time", message: "Pressure tactic detected", weight: 15 },
  { keyword: "whatsapp us", message: "Unprofessional contact method", weight: 10 },
  { keyword: "gmail.com", message: "Corporate job using personal email", weight: 15 },
  { keyword: "yahoo.com", message: "Corporate job using personal email", weight: 15 },
  { keyword: "urgent hiring", message: "Urgency pressure tactic", weight: 10 },
  { keyword: "no interview", message: "No interview process mentioned", weight: 20 },
  { keyword: "pay registration fee", message: "Asking for money upfront", weight: 30 },
  { keyword: "wire transfer", message: "Suspicious payment method", weight: 25 }
];

// POST /api/analyze
router.post('/analyze', validateJob, async (req, res) => {
  const { jobText } = req.body;

  const text = jobText.toLowerCase();

  // Find matching red flags
  const foundFlags = [];
  let totalScore = 0;

  redFlags.forEach((flag) => {
    if (text.includes(flag.keyword)) {
      foundFlags.push(flag.message);
      totalScore += flag.weight;
    }
  });

  // Cap score at 100
  totalScore = Math.min(totalScore, 100);

  // Determine verdict
  let verdict = '';
  if (totalScore <= 15) {
    verdict = 'Safe';
  } else if (totalScore <= 45) {
    verdict = 'Suspicious';
  } else {
    verdict = 'Fake';
  }

  // Save to database
  try {
    const job = new Job({
      jobText,
      score: totalScore,
      verdict,
      flags: foundFlags,
    });
    await job.save();
  } catch (err) {
    console.error('DB save error:', err);
  }

  res.json({
    score: totalScore,
    verdict,
    flags: foundFlags,
  });
});

module.exports = router;