const validateJob = (req, res, next) => {
  const { jobText } = req.body;

  // Check if jobText exists
  if (!jobText) {
    return res.status(400).json({ 
      error: 'Job text is required' 
    });
  }

  // Check if jobText is too short
  if (jobText.trim().length < 10) {
    return res.status(400).json({ 
      error: 'Job text is too short' 
    });
  }

  // Check if jobText is too long
  if (jobText.trim().length > 10000) {
    return res.status(400).json({ 
      error: 'Job text is too long' 
    });
  }

  // Remove extra spaces
  req.body.jobText = jobText.trim();

  next();
};

module.exports = validateJob;