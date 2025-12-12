const express = require('express');
const router = express.Router();
const Person = require('../models/Person');
const auth = require('../middleware/auth');  // Import auth middleware

/**
 * GET /api/search (protected)
 * Query params: lat, lng, radiusKm, bloodGroup, role
 *
 * Returns nearest-first results found within radius (meters).
 */
router.get('/', auth, async (req, res, next) => {
  try {
    const { lat, lng, radiusKm = 10, bloodGroup, role } = req.query;
    if (!lat || !lng) return res.status(400).json({ message: 'lat and lng required' });

    const maxDistance = parseFloat(radiusKm) * 1000; // meters

    const query = {
      location: {
        $nearSphere: {
          $geometry: { type: 'Point', coordinates: [parseFloat(lng), parseFloat(lat)] },
          $maxDistance: maxDistance
        }
      }
    };

    if (bloodGroup) query.bloodGroup = bloodGroup;
    if (role) query.role = role;
    if (role === 'donor') query.available = true;

    // limit to 100 results by default
    const results = await Person.find(query).limit(100).select('-__v -password');  // Exclude password

    res.json({ count: results.length, results });
  } catch (err) {
    next(err);
  }
});

module.exports = router;