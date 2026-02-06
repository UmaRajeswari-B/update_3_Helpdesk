const jwt = require("jsonwebtoken");
const User = require("../models/User");

const SECRET = "internship_secret_key";

const authMiddleware = (allowedRoles = []) => {
  return async (req, res, next) => {
    try {
      const authHeader = req.headers.authorization;

      if (!authHeader) {
        return res.status(401).json({ message: "No token provided" });
      }

      // Extract token from "Bearer <token>"
      const token = authHeader.split(" ")[1];
      if (!token) {
        return res.status(401).json({ message: "Token missing" });
      }

      const decoded = jwt.verify(token, SECRET);
      const user = await User.findById(decoded.id);

      if (!user) return res.status(401).json({ message: "Invalid token" });
      if (user.status === "inactive")
        return res.status(403).json({ message: "User inactive" });
      if (allowedRoles.length && !allowedRoles.includes(user.role)) {
        return res.status(403).json({ message: "No access" });
      }

      req.user = user;
      next();
    } catch (err) {
      console.error(err);
      return res.status(401).json({ message: "Unauthorized" });
    }
  };
};

module.exports = authMiddleware;