const jwt = require('jsonwebtoken');

function authenticateToken(req, res, next) {
  const authHeader = req.headers["authorization"];
  const token = authHeader && authHeader.split(" ")[1];

  if (!token) {
    return res.status(401).json({
      status: "fail",
      message: "Missing access token",
    });
  }

  jwt.verify(token, process.env.ACCESS_TOKEN_KEY, (err, payload) => {
    if (err) {
      return res.status(403).json({
        status: "fail",
        message: "Invalid access token",
      });
    }

    req.auth = payload;
    next();
  });
}

module.exports = authenticateToken;
