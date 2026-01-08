const pool = require("../../configs/database_config");
const { nanoid } = require("nanoid");
const bcrypt = require("bcrypt");
const {
  generateAccessToken,
  generateRefreshToken,
  verifyRefreshToken,
} = require("../../utils/token_util");

async function registerUser(user) {
  const { username, password, fullname } = user;
  const id = `user-${nanoid(16)}`;

  const check = await pool.query("SELECT id FROM users WHERE username = $1", [
    username,
  ]);
  if (check.rows.length > 0) {
    return {
      statusCode: 400,
      status: "fail",
      message: "Username sudah digunakan",
    };
  }

  const hashedPassword = await bcrypt.hash(password, 10);

  const result = await pool.query(
    "INSERT INTO users (id, username, password, fullname) VALUES ($1, $2, $3, $4) RETURNING id",
    [id, username, hashedPassword, fullname]
  );

  return {
    statusCode: 201,
    status: "success",
    data: {
      userId: result.rows[0].id,
    },
  };
}

async function loginUser(user) {
  const { username, password } = user;
  const id = `auth-${nanoid(16)}`;
  const result = await pool.query("SELECT * FROM users WHERE username = $1", [
    username,
  ]);
  if (result.rows.length === 0) {
    return {
      statusCode: 401,
      status: "fail",
      message: "Username atau password salah",
    };
  }

  const dbUser = result.rows[0];

  const valid = await bcrypt.compare(password, dbUser.password);
  if (!valid) {
    return {
      statusCode: 401,
      status: "fail",
      message: "Username atau password salah",
    };
  }

  const accessToken = generateAccessToken({ userId: dbUser.id });
  const refreshToken = generateRefreshToken({ userId: dbUser.id });

  await pool.query(
    "INSERT INTO authentications (id, refresh_token) VALUES ($1, $2)",
    [id, refreshToken]
  );

  return {
    statusCode: 201,
    status: "success",
    data: {
      userId: dbUser.id,
      accessToken,
      refreshToken,
    },
  };
}

async function UpdateAccessToken(token) {
  const findToken = await pool.query(
    "SELECT * FROM authentications WHERE refresh_token = $1",
    [token]
  );

  if (findToken.rows.length === 0) {
    return {
      statusCode: 400,
      status: "fail",
      message: "Invalid refresh token",
    };
  }

  const { userId } = verifyRefreshToken(token);
  const newAccessToken = generateAccessToken({ userId });

  return {
    statusCode: 200,
    status: "success",
    data: {
      accessToken: newAccessToken,
    },
  };
}

async function DeleteAccessToken(token) {
  const findToken = await pool.query(
    "SELECT * FROM authentications WHERE refresh_token = $1",
    [token]
  );

  if (findToken.rows.length === 0) {
    return {
      statusCode: 400,
      status: "fail",
      message: "Invalid refresh token",
    };
  }

  await pool.query("DELETE FROM authentications WHERE refresh_token = $1", [
    token,
  ]);

  return {
    statusCode: 200,
    status: "success",
    message: "Success delete refresh token",
  };
}

module.exports = {
  registerUser,
  loginUser,
  UpdateAccessToken,
  DeleteAccessToken,
};
