const authService = require("../services/authService");
const jwt = require("jsonwebtoken");

const JWT_SECRET = process.env.JWT_SECRET || "your_secret_key_change_in_production";
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || "7d";
/**
 * Generate JWT token
 * @param {Object} payload - Token payload {id, email, name}
 * @returns {string} JWT token
 */
function generateToken(payload) {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });
}
/**
 * Register new user
 * POST /api/auth/register
 * Body: {name, email, password}
 */
async function register(req, res, next) {
  try {
    const { name, email, password } = req.body;

    // Validate input
    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: "Name, email, and password are required"
      });
    }

    // Check if email already exists
    const existing = await authService.findUserByEmail(email);
    if (existing) {
      return res.status(409).json({
        success: false,
        message: "Email sudah terdaftar"
      });
    }
    // Create user
    const user = await authService.createUser({ name, email, password });

    res.status(201).json({
      success: true,
      message: "Registrasi berhasil",
      user
    });
  } catch (err) {
    next(err);
  }
}
/**
 * Login user
 * POST /api/auth/login
 * Body: {email, password}
 * Returns: {token, user}
 */
async function login(req, res, next) {
  try {
    const { email, password } = req.body;

    // Validate input
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required"
      });
    }
    //Find user
    const user = await authService.findUserByEmail(email);
    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Invalid credentials"
      });
    }
    //Verify password (handle both uppercase and lowercase column names from Oracle)
    const storedPassword = user.PASSWORD || user.password;
    const isPasswordValid = await authService.verifyPassword(password, storedPassword);

    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: "Invalid credentials"
      });
    }

    //Generate token
    const userPayload = {
      id: user.ID || user.id,
      email: user.EMAIL || user.email,
      name: user.NAME || user.name
    };
    const token = generateToken(userPayload);

    res.json({
      success: true,
      message: "Login berhasil",
      token,
      user: userPayload
    });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  register,
  login,
  generateToken
};
