const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');

// Check controller
if (!authController || !authController.login) {
  console.error("❌ authController not loaded correctly. Check file path or exports.");
}

router.post('/login', authController.login);

module.exports = router;



