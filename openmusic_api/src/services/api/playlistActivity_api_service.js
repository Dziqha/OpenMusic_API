const { nanoid } = require("nanoid");
const pool = require("../../configs/database_config");

async function logPlaylistActivity(playlistId, songId, userId, action) {
  const id = `activity-${nanoid(16)}`;
  await pool.query(
    `INSERT INTO playlist_song_activities (id, playlist_id, song_id, user_id, action, time)
     VALUES ($1, $2, $3, $4, $5, NOW())`,
    [id, playlistId, songId, userId, action]
  );
}

async function getPlaylistActivities(playlistId, userId) {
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

  const isOwner = findPlaylist.rows[0].owner === userId;

  if (!isOwner) {
    const collaboratorCheck = await pool.query(
      `SELECT * FROM collaborations 
       WHERE playlist_id = $1 AND user_id = $2`,
      [playlistId, userId]
    );

    if (collaboratorCheck.rows.length === 0) {
      return {
        statusCode: 403,
        status: "fail",
        message: "You don't have access to this playlist",
      };
    }
  }

  const result = await pool.query(
    `SELECT u.username, s.title, a.action, a.time
     FROM playlist_song_activities a
     INNER JOIN users u ON a.user_id = u.id
     INNER JOIN songs s ON a.song_id = s.id
     WHERE a.playlist_id = $1
     ORDER BY a.time ASC`,
    [playlistId]
  );

  return {
    statusCode: 200,
    status: "success",
    data: {
      playlistId,
      activities: result.rows,
    },
  };
}

module.exports = { logPlaylistActivity, getPlaylistActivities };
