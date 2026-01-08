const pool = require("../../configs/database_config");
const { logPlaylistActivity } = require("./playlistActivity_api_service");
const { nanoid } = require("nanoid");
const { publishMessageMQ } = require("../rabbitmq/producer_rabbitmq");

async function createPlaylist(playlist, ownerId) {
  const { name } = playlist;
  const id = `playlist-${nanoid(16)}`;
  const result = await pool.query(
    "INSERT INTO playlists (id, name, owner) VALUES ($1, $2, $3) RETURNING *",
    [id, name, ownerId]
  );
  return {
    statusCode: 201,
    status: "success",
    data: {
      playlistId: result.rows[0].id,
    },
  };
}

async function getAllPlaylist(userId) {
  const result = await pool.query(
    `
   SELECT DISTINCT ON (p.name, p.owner) 
    p.id, p.name, u.username
    FROM playlists p
    JOIN users u ON p.owner = u.id
    WHERE p.owner = $1
    OR EXISTS (
    SELECT 1 
    FROM collaborations c
    WHERE c.playlist_id = p.id
        AND c.user_id = $1
       )
    ORDER BY p.name, p.owner, p.id
    `,
    [userId]
  );

  return {
    statusCode: 200,
    status: "success",
    data: {
      playlists: result.rows,
    },
  };
}

async function getPlaylistByUser(userId) {
  const result = await pool.query("SELECT * FROM playlists WHERE owner = $1", [
    userId,
  ]);
  if (result.rows.length === 0) {
    return {
      statusCode: 404,
      status: "fail",
      message: "playlist not found",
    };
  }
  return {
    statusCode: 200,
    status: "success",
    data: {
      playlists: result.rows.map((playlist) => ({
        id: playlist.id,
        name: playlist.name,
        owner: playlist.owner,
      })),
    },
  };
}

async function addSongToPlaylist(playlistId, songId, userId) {
  const id = `playlist-song-${nanoid(16)}`;

  const findSong = await pool.query("SELECT * FROM songs WHERE id = $1", [
    songId,
  ]);
  if (findSong.rows.length === 0) {
    return {
      statusCode: 404,
      status: "fail",
      message: "Song not found",
    };
  }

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

  const checkExisting = await pool.query(
    "SELECT * FROM playlist_songs WHERE playlist_id = $1 AND song_id = $2",
    [playlistId, songId]
  );
  if (checkExisting.rows.length > 0) {
    return {
      statusCode: 403,
      status: "fail",
      message: "Song already in playlist",
    };
  }

  await pool.query(
    `INSERT INTO playlist_songs (id, playlist_id, song_id)
     VALUES ($1, $2, $3)
     RETURNING id`,
    [id, playlistId, songId]
  );

  await logPlaylistActivity(playlistId, songId, userId, "add");

  return {
    statusCode: 201,
    status: "success",
    message: "Success add song to playlist",
  };
}

async function getPlaylistWithSongs(playlistId, userId) {
  const result = await pool.query(
    `SELECT p.id AS playlist_id,
            p.name AS playlist_name,
            p.owner,
            u.username,
            s.id AS song_id,
            s.title AS song_title,
            s.performer AS song_performer
     FROM playlists p
     JOIN users u ON u.id = p.owner
     LEFT JOIN playlist_songs ps ON ps.playlist_id = p.id
     LEFT JOIN songs s ON s.id = ps.song_id
     WHERE p.id = $1`,
    [playlistId]
  );

  if (result.rows.length === 0) {
    return { statusCode: 404, status: "fail", message: "Playlist not found" };
  }

  const isOwner = result.rows[0].owner === userId;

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

  return {
    statusCode: 200,
    status: "success",
    data: {
      playlist: {
        id: result.rows[0].playlist_id,
        name: result.rows[0].playlist_name,
        username: result.rows[0].username,
        songs: result.rows
          .filter((row) => row.song_id)
          .map((row) => ({
            id: row.song_id,
            title: row.song_title,
            performer: row.song_performer,
          })),
      },
    },
  };
}

async function deleteSongFromPlaylist(playlistId, songId, userId) {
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

  const findSong = await pool.query("SELECT * FROM songs WHERE id = $1", [
    songId,
  ]);
  if (findSong.rows.length === 0) {
    return {
      statusCode: 404,
      status: "fail",
      message: "Song not found",
    };
  }

  const checkExisting = await pool.query(
    "SELECT * FROM playlist_songs WHERE playlist_id = $1 AND song_id = $2",
    [playlistId, songId]
  );
  if (checkExisting.rows.length === 0) {
    return {
      statusCode: 404,
      status: "fail",
      message: "Song not in playlist",
    };
  }

  await pool.query(
    `DELETE FROM playlist_songs
       WHERE playlist_id = $1 AND song_id = $2`,
    [playlistId, songId]
  );
  await logPlaylistActivity(playlistId, songId, userId, "delete");
  return {
    statusCode: 200,
    status: "success",
    message: "Success delete song from playlist",
  };
}

async function deletePlaylist(playlistId, userId) {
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

  if (findPlaylist.rows[0].owner !== userId) {
    return {
      statusCode: 403,
      status: "fail",
      message: "You don't have access to this playlist",
    };
  }

  await pool.query(
    `DELETE FROM playlist_songs
       WHERE playlist_id = $1`,
    [playlistId]
  );

  await pool.query(
    `DELETE FROM playlists
       WHERE id = $1`,
    [playlistId]
  );

  return {
    statusCode: 200,
    status: "success",
    message: "Success delete playlist",
  };
}

async function exportPlaylist(playlistId, userId, targetEmail) {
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

  if (findPlaylist.rows[0].owner !== userId) {
    return {
      statusCode: 403,
      status: "fail",
      message: "You don't have access to this playlist",
    };
  }

  const songsResult = await pool.query(
    `SELECT s.id, s.title, s.performer
     FROM playlist_songs ps
     JOIN songs s ON s.id = ps.song_id
     WHERE ps.playlist_id = $1`,
    [playlistId]
  );

  const playlistData = {
    id: findPlaylist.rows[0].id,
    name: findPlaylist.rows[0].name,
    songs: songsResult.rows || [],
  };

  await publishMessageMQ(
    process.env.RABBITMQ_QUEUE || "export_playlists_queue",
    {
      playlist: playlistData,
      targetEmail,
    }
  );

  return {
    statusCode: 201,
    status: "success",
    message: "Permintaan Anda sedang kami proses",
  };
}


module.exports = {
  createPlaylist,
  getAllPlaylist,
  getPlaylistByUser,
  addSongToPlaylist,
  getPlaylistWithSongs,
  deleteSongFromPlaylist,
  deletePlaylist,
  exportPlaylist,
};
