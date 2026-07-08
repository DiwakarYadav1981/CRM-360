const jwt = require("jsonwebtoken");
const { User } = require("./models");

// Checks the request has a valid login token
const protect = async (req, res, next) => {
    const header = req.headers.authorization;
    if (!header || !header.startsWith("Bearer")) {
        return res.status(401).json({ message: "Not authorized, no token" });
    }
    try {
        const token = header.split(" ")[1];
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.user = await User.findById(decoded.id).select("-password");
        if (!req.user) return res.status(401).json({ message: "User not found" });
        next();
    } catch {
        return res.status(401).json({ message: "Invalid token" });
    }
};
// Checks the logged-in user's role is allowed
const authorize = (...roles) => (req, res, next) => {
    if (!roles.includes(req.user.role)) {
        return res.status(403).json({ message: "Access denied" });
    }
    next();
};

module.exports = { protect, authorize };