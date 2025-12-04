import jwt from "jsonwebtoken";

export const identifier = async (req, res, next) => {
  let token;

  // 1. Check where the token comes from
  if (req.headers.client === "not-browser") {
    token = req.headers.authorization;
  } else {
    token = req.cookies["authorization"];
  }

  // 2. Token must be present
  if (!token) {
    return res.status(401).json({
      success: false,
      message: "Unauthorized: Token missing",
    });
  }

  try {
    // 3. Handle token structure (Bearer <token>)
    const userToken = token.startsWith("Bearer ")
      ? token.split(" ")[1]
      : token;

    // 4. Verify token
    const jwtVerify = jwt.verify(userToken, process.env.TOKEN_SECRET);

    // 5. Attach user to request
    req.user = jwtVerify;
    next();
  } catch (error) {
    console.error("JWT verification error:", error.message);
    return res.status(401).json({
      success: false,
      message: "Unauthorized: Invalid or expired token",
    });
  }
};
