const pool = require("../../configs/database_config");
const { nanoid } = require("nanoid");

async function createCollaborator(body, ownerId) {
  const { playlistId, userId } = body;
  const id = `collaborator-${nanoid(16)}`;

  const findPlaylist = await pool.query(
    "SELECT * FROM playlists WHERE id = $1",
    [playlistId]
  );

  if (findPlaylist.rows.length === 0) {
    return {
      statusCode: 404,
      status: "fail",
      message: "Playlist not found",
    };
  }

  if (findPlaylist.rows[0].owner !== ownerId) {
    return {
      statusCode: 403,
      status: "fail",
      message: "You don't have access to add collaborator from this playlist",
    };
  }

  const findUser = await pool.query("SELECT * FROM users WHERE id = $1", [
    userId,
  ]);

  if (findUser.rows.length === 0) {
    return {
      statusCode: 404,
      status: "fail",
      message: "User not found",
    };
  }

  if (findPlaylist.rows[0].owner === userId) {
    return {
      statusCode: 403,
      status: "fail",
      message: "You can't add yourself as a collaborator",
    };
  }

  const existingCollaborator = await pool.query(
    "SELECT * FROM collaborations WHERE playlist_id = $1 AND user_id = $2",
    [playlistId, userId]
  );

  if (existingCollaborator.rows.length > 0) {
    return {
      statusCode: 400,
      status: "fail",
      message: "User is already a collaborator",
    };
  }

  const result = await pool.query(
    `INSERT INTO collaborations (id, playlist_id, user_id)
         VALUES ($1, $2, $3)
         RETURNING *`,
    [id, playlistId, userId]
  );

  return {
    statusCode: 201,
    status: "success",
    data: {
      collaborationId: result.rows[0].id,
    },
  };
}

async function deleteCollaborator(playlistId, userId, ownerId) {
  const findPlaylist = await pool.query(
    "SELECT * FROM playlists WHERE id = $1",
    [playlistId]
  );

  if (findPlaylist.rows.length === 0) {
    return {
      statusCode: 404,
      status: "fail",
      message: "Playlist not found",
    };
  }

  if (findPlaylist.rows[0].owner !== ownerId) {
    return {
      statusCode: 403,
      status: "fail",
      message:
        "You don't have access to delete collaborator from this playlist",
    };
  }

  const findCollaborator = await pool.query(
    "SELECT * FROM collaborations WHERE playlist_id = $1 AND user_id = $2",
    [playlistId, userId]
  );

  if (findCollaborator.rows.length === 0) {
    return {
      statusCode: 404,
      status: "fail",
      message: "Collaboration not found",
    };
  }

  await pool.query(
    `DELETE FROM collaborations WHERE playlist_id = $1 AND user_id = $2`,
    [playlistId, userId]
  );

  return {
    statusCode: 200,
    status: "success",
    message: "Success delete collaborator",
  };
}

module.exports = { createCollaborator, deleteCollaborator };
