// controllers/personController.js
const { validationResult } = require("express-validator");
const Person = require("../models/Person");

/**
 * ✅ Helper function to handle validation errors.
 * Returns true if validation fails (to stop further execution).
 */
const handleValidationErrors = (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    res.status(400).json({ errors: errors.array() });
    return true;
  }
  return false;
};

// ----------------------------------------------------
// ✅ Get all persons (with optional filters)
// ----------------------------------------------------
const getAllPersons = async (req, res) => {
  try {
    if (handleValidationErrors(req, res)) return;

    const { role, bloodGroup } = req.query;
    const filter = {};

    if (role && role.trim() && role !== "All Roles") filter.role = role;
    if (bloodGroup && bloodGroup.trim() && bloodGroup !== "All Blood Groups")
      filter.bloodGroup = bloodGroup;

    const persons = await Person.find(filter);
    res.status(200).json(persons);
  } catch (error) {
    console.error("❌ Error fetching persons:", error.message);
    res.status(500).json({
      message: "Error fetching persons",
      error: error.message,
    });
  }
};

// ----------------------------------------------------
// ✅ Create a new person (registration)
// ----------------------------------------------------
const createPerson = async (req, res) => {
  try {
    if (handleValidationErrors(req, res)) return;

    const {
      name,
      phone,
      email,
      password,
      bloodGroup,
      role,
      lat,
      lng,
      available,
    } = req.body;

    const latitude = parseFloat(lat);
    const longitude = parseFloat(lng);

    if (isNaN(latitude) || isNaN(longitude)) {
      return res.status(400).json({
        message: "Invalid latitude or longitude provided.",
      });
    }

    // GeoJSON location
    const location = {
      type: "Point",
      coordinates: [longitude, latitude],
    };

    const newPerson = new Person({
      name,
      phone,
      email,
      password, // You can hash this later if needed
      bloodGroup,
      role,
      available: available ?? false,
      location,
    });

    await newPerson.save();

    res.status(201).json({
      message: "Person registered successfully",
      person: newPerson,
    });
  } catch (error) {
    console.error("❌ Error creating person:", error.message);
    res.status(500).json({
      message: "Error creating person",
      error: error.message,
    });
  }
};

// ----------------------------------------------------
// ✅ Update donor availability
// ----------------------------------------------------
const updateAvailability = async (req, res) => {
  try {
    if (handleValidationErrors(req, res)) return;

    const { id } = req.params;
    const { available } = req.body;

    const person = await Person.findById(id);
    if (!person) {
      return res.status(404).json({ message: "Person not found" });
    }

    person.available = available;
    await person.save();

    res.status(200).json({
      message: "Availability updated successfully",
      person,
    });
  } catch (error) {
    console.error("❌ Error updating availability:", error.message);
    res.status(500).json({
      message: "Error updating availability",
      error: error.message,
    });
  }
};

// ----------------------------------------------------
// ✅ Get nearby persons (authenticated route)
// ----------------------------------------------------
const getNearbyPersons = async (req, res) => {
  try {
    if (handleValidationErrors(req, res)) return;

    const { lat, lng, radius = 10 } = req.query;

    if (!lat || !lng) {
      return res
        .status(400)
        .json({ message: "Latitude and Longitude are required" });
    }

    const latitude = parseFloat(lat);
    const longitude = parseFloat(lng);
    const distance = parseFloat(radius) * 1000; // km → meters

    const persons = await Person.find({
      location: {
        $near: {
          $geometry: { type: "Point", coordinates: [longitude, latitude] },
          $maxDistance: distance,
        },
      },
    });

    res.status(200).json(persons);
  } catch (error) {
    console.error("❌ Error fetching nearby persons:", error.message);
    res.status(500).json({
      message: "Error fetching nearby persons",
      error: error.message,
    });
  }
};

// ----------------------------------------------------
// ✅ Get person by ID
// ----------------------------------------------------
const getPerson = async (req, res) => {
  try {
    const { id } = req.params;
    const person = await Person.findById(id);
    if (!person) {
      return res.status(404).json({ message: "Person not found" });
    }
    res.status(200).json(person);
  } catch (error) {
    console.error("❌ Error fetching person:", error.message);
    res.status(500).json({
      message: "Error fetching person",
      error: error.message,
    });
  }
};

// ----------------------------------------------------
// ✅ Public nearby search (for map / open access)
// ----------------------------------------------------
const searchNearby = async (req, res) => {
  try {
    const { lat, lng, role = "donor", maxDistance = 10000 } = req.query;

    if (!lat || !lng) {
      return res.status(400).json({ message: "Latitude and Longitude required" });
    }

    const persons = await Person.find({
      role,
      location: {
        $near: {
          $geometry: { type: "Point", coordinates: [parseFloat(lng), parseFloat(lat)] },
          $maxDistance: parseFloat(maxDistance),
        },
      },
    }).limit(20);

    res.json({ count: persons.length, results: persons });
  } catch (error) {
    console.error("❌ Error in searchNearby:", error.message);
    res.status(500).json({ message: "Error searching nearby persons", error: error.message });
  }
};

// ----------------------------------------------------
// ✅ Export all controller functions
// ----------------------------------------------------
module.exports = {
  getAllPersons,
  createPerson,
  updateAvailability,
  getNearbyPersons,
  getPerson,
  searchNearby,
};






