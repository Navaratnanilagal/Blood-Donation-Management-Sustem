const jwt = require('jsonwebtoken');
const Person = require('../models/Person'); // adjust path if needed

// ✅ LOGIN CONTROLLER
exports.login = async (req, res) => {
  try {
    const { phone, password } = req.body;

    console.log("📞 Phone:", phone);
    console.log("🔑 Entered Password:", password);

    // 1️⃣ Find the user by phone
    const person = await Person.findOne({ phone });
    if (!person) {
      console.log("❌ No user found for that phone");
      return res.status(401).json({ message: 'User not found' });
    }

    console.log("👤 Found user:", person.name);
    console.log("🧂 Stored hash:", person.password);

    // 2️⃣ Compare the entered password with the stored hash
    const isMatch = await person.comparePassword(password);
    console.log("✅ Password match result:", isMatch);

    if (!isMatch) {
      console.log("❌ Password mismatch!");
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    // 3️⃣ Create JWT token
    const token = jwt.sign(
      { id: person._id, role: person.role },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    // 4️⃣ Send response
    res.json({
      token,
      person: {
        id: person._id,
        name: person.name,
        phone: person.phone,
        role: person.role
      },
    });

  } catch (err) {
    console.error("🔥 Login error:", err);
    res.status(500).json({ message: 'Server error' });
  }
};
