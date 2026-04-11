const jwtLib = require("jsonwebtoken");
const UserAccount = require("../models/User");

const requireAuth = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({ message: "Access denied. Token is missing or improperly formatted." });
    }

    const rawToken = authHeader.split(" ")[1];
    const payload = jwtLib.verify(rawToken, process.env.JWT_SECRET);

    const currentUser = await UserAccount.findById(payload.userId).select("-password");

    if (!currentUser) {
      return res.status(401).json({ message: "Access denied. Associated user not found." });
    }

    req.user = currentUser;
    next();
  } catch (err) {
    return res.status(401).json({ message: "Access denied. Token is invalid or expired." });
  }
};

module.exports = { protect: requireAuth };

