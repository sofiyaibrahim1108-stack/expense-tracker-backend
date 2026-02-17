import jwt from "jsonwebtoken"

export function authMiddleware(req, res, next) {
  const authHeader = req.headers.authorization

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({
      success: false,
      error: "Authorization token missing"
    })
  }

  const token = authHeader.split(" ")[1]

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET)

    if (decoded.purpose !== "AUTH") {
      return res.status(403).json({
        success: false,
        error: "Invalid token purpose"
      })
    }

    req.user = {
      userId: decoded.userId
    }

    next()
  } catch (err) {
    return res.status(401).json({
      success: false,
      error: "Token expired or invalid"
    })
  }
}
