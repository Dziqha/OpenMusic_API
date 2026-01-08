const crypto = require("crypto");

function generateKey(length = 64) {
  return crypto.randomBytes(length).toString("hex");
}

console.log("ACCESS_TOKEN_KEY=", generateKey(32));
console.log("REFRESH_TOKEN_KEY=", generateKey(32));
