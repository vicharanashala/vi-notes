const jwtTokenLib = require("jsonwebtoken");

const createAuthToken = (uid) => {
  return jwtTokenLib.sign(
    { userId: uid },
    process.env.JWT_SECRET,
    { expiresIn: "7d" }
  );
};

module.exports = createAuthToken;