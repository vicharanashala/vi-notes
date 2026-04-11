const bcrypt = require("bcryptjs");
const UserAccount = require("../models/User");
const makeJwt = require("../utils/generateToken");

const registerUser = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: "Incomplete registration data" });
    }

    const emailKey = email.trim().toLowerCase();
    const isDuplicate = await UserAccount.findOne({ email: emailKey });

    if (isDuplicate) {
      return res.status(400).json({ message: "Account with this email already exists" });
    }

    const passSalt = await bcrypt.genSalt(10);
    const securedPassword = await bcrypt.hash(password, passSalt);

    const createdRecord = await UserAccount.create({
      name,
      email: emailKey,
      password: securedPassword,
      authProvider: "local",
    });

    const authToken = makeJwt(createdRecord._id);

    return res.status(201).json({
      message: "Registration completed successfully",
      token: authToken,
      user: {
        id: createdRecord._id,
        name: createdRecord.name,
        email: createdRecord.email,
        authProvider: createdRecord.authProvider,
      },
    });
  } catch (err) {
    console.error("Signup exception:", err.message);
    return res.status(500).json({ message: "Internal server error during account creation" });
  }
};

const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: "Missing required credentials for login" });
    }

    const emailKey = email.trim().toLowerCase();
    const accountRecord = await UserAccount.findOne({ email: emailKey });

    if (!accountRecord) {
      return res.status(400).json({ message: "Invalid email or password provided" });
    }

    if (!accountRecord.password) {
      return res.status(400).json({ message: "Account linked to third-party provider" });
    }

    const passwordMatches = await bcrypt.compare(password, accountRecord.password);

    if (!passwordMatches) {
      return res.status(400).json({ message: "Invalid email or password provided" });
    }

    const authToken = makeJwt(accountRecord._id);

    return res.status(200).json({
      message: "Successfully logged in",
      token: authToken,
      user: {
        id: accountRecord._id,
        name: accountRecord.name,
        email: accountRecord.email,
        authProvider: accountRecord.authProvider,
      },
    });
  } catch (err) {
    console.error("Signin exception:", err.message);
    return res.status(500).json({ message: "Internal server error during login operation" });
  }
};

const getMe = async (req, res) => {
  try {
    return res.status(200).json({
      id: req.user._id,
      name: req.user.name,
      email: req.user.email,
      authProvider: req.user.authProvider,
      createdAt: req.user.createdAt,
      updatedAt: req.user.updatedAt,
    });
  } catch (err) {
    console.error("Profile fetch exception:", err.message);
    return res.status(500).json({ message: "Failed to retrieve user profile" });
  }
};

module.exports = {
  registerUser,
  loginUser,
  getMe,
};
