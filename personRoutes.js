// routes/personRoutes.js
const express = require('express');
const router = express.Router();
const personController = require('../controllers/personController');

// ----------------------------------------------------
// ✅ ROUTES
// ----------------------------------------------------

// Get all persons
router.get('/', personController.getAllPersons);

// Create (Register) a new person
router.post('/', personController.createPerson);

// Update donor availability
router.put('/:id/availability', personController.updateAvailability);

// Get nearby persons (protected route)
router.get('/nearby', personController.getNearbyPersons);

// Public search for nearby persons (for map)
router.get('/public/search', personController.searchNearby);

// ----------------------------------------------------
// ✅ EXPORT ROUTER
// ----------------------------------------------------
module.exports = router;












