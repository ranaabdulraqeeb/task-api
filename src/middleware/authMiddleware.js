import jwt from "jsonwebtoken";

export const authMiddleware = (req, res, next) => {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
        return res.status(401).json({ message: "Token Missing" })
    }
    const token = authHeader.split(" ")[1];
    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET)
        req.user = { id: decoded.id, role: decoded.role };
        next();
    } catch (err) {
        console.error(err);
        if (err.name === "TokenExpiredError") {
            return res.status(401).json({ message: "Token expired" })
        }
        return res.status(401).json({ message: "Invalid Token" })
    }

}
export const authRoles = (...roles) => {
    return (req, res, next) => {
        if (!roles.includes(req.user.role)) {
            return res.status(403).json({ message: "Access Denied" })
        }
        next()
    }
}