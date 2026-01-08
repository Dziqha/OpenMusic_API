const pool = require("../../configs/database_config");
const { nanoid } = require("nanoid");
const { redisClient } = require("../../configs/redis_config");
const {
  uploadToS3Storage,
  getCoverUrl,
} = require("../../utils/storage-cover_util");

async function createAlbum(album) {
  const { name, year } = album;
  const id = `album-${nanoid(16)}`;
  const result = await pool.query(
    "INSERT INTO albums (id, name, year) VALUES ($1, $2, $3) RETURNING *",
    [id, name, year]
  );
  return {
    statusCode: 201,
    status: "success",
    data: {
      albumId: result.rows[0].id,
    },
  };
}

async function getAllAlbum() {
  const result = await pool.query("SELECT * FROM albums");
  if (result.rows.length === 0) {
    return {
      statusCode: 404,
      status: "fail",
      message: "album not found",
    };
  }
  return {
    statusCode: 200,
    status: "success",
    data: {
      albums: result.rows,
    },
  };
}

async function getAlbumById(id) {
  const result = await pool.query(
    `SELECT albums.id AS album_id, albums.name AS album_name, albums.year, albums.cover_url,
            songs.id AS song_id, songs.title, songs.performer
     FROM albums 
     LEFT JOIN songs ON albums.id = songs.album_id
     WHERE albums.id = $1`,
    [id]
  );

  if (result.rows.length === 0) {
    return {
      statusCode: 404,
      status: "fail",
      message: "album not found",
    };
  }

  const album = {
    id: result.rows[0].album_id,
    name: result.rows[0].album_name,
    year: result.rows[0].year,
    coverUrl: null,
    songs: result.rows
      .filter((row) => row.song_id)
      .map((row) => ({
        id: row.song_id,
        title: row.title,
        performer: row.performer,
      })),
  };

  if (result.rows[0].cover_url) {
    album.coverUrl = await getCoverUrl(result.rows[0].cover_url);
  }

  return {
    statusCode: 200,
    status: "success",
    data: { album },
  };
}

async function updateAlbum(id, album) {
  const { name, year } = album;
  const findAlbum = await pool.query("SELECT * FROM albums WHERE id = $1", [
    id,
  ]);
  if (findAlbum.rows.length === 0) {
    return {
      statusCode: 404,
      status: "fail",
      message: "album not found",
    };
  }
  await pool.query(
    "UPDATE albums SET name = $1, year = $2 WHERE id = $3 RETURNING *",
    [name, year, id]
  );
  return {
    statusCode: 200,
    status: "success",
    message: "Success update album",
  };
}

async function deleteAlbum(id) {
  const findAlbum = await pool.query("SELECT * FROM albums WHERE id = $1", [
    id,
  ]);
  if (findAlbum.rows.length === 0) {
    return {
      statusCode: 404,
      status: "fail",
      message: "album not found",
    };
  }
  await pool.query("DELETE FROM albums WHERE id = $1 RETURNING *", [id]);
  return {
    statusCode: 200,
    status: "success",
    message: "Success delete album",
  };
}

async function saveAlbumCover(albumId, file) {
  const albumRes = await pool.query(
    `SELECT cover_url FROM albums WHERE id=$1`,
    [albumId]
  );
  if (albumRes.rows.length === 0) {
    return {
      statusCode: 404,
      status: "fail",
      message: "album not found",
    };
  }

  const coverUrl = await uploadToS3Storage(file, albumId);
  await pool.query(`UPDATE albums SET cover_url = $1 WHERE id = $2`, [
    coverUrl,
    albumId,
  ]);

  return {
    statusCode: 201,
    status: "success",
    message: "Sampul berhasil diunggah",
  };
}

async function likeAlbum(albumId, userId) {
  const id = `like-${nanoid(16)}`;
  const findAlbum = await pool.query("SELECT * FROM albums WHERE id = $1", [
    albumId,
  ]);
  if (findAlbum.rows.length === 0) {
    return {
      statusCode: 404,
      status: "fail",
      message: "album not found",
    };
  }
  if (!userId) {
    return {
      statusCode: 401,
      status: "fail",
      message: "Anda belum login",
    };
  }

  if (findAlbum.rows[0].userId === userId) {
    return {
      statusCode: 400,
      status: "fail",
      message: "Anda tidak dapat menyukai album sendiri",
    };
  }

  const existing = await pool.query(
    "SELECT * FROM user_album_likes WHERE album_id=$1 AND user_id=$2",
    [albumId, userId]
  );

  if (existing.rows.length > 0) {
    return {
      statusCode: 400,
      status: "fail",
      message: "Anda sudah menyukai album ini",
    };
  }

  await pool.query(
    "INSERT INTO user_album_likes (id, album_id, user_id) VALUES ($1, $2, $3)",
    [id, albumId, userId]
  );

  await redisClient.del(`album-likes:${albumId}`);

  return {
    statusCode: 201,
    status: "success",
    message: "Success like album",
  };
}

async function unlikeAlbum(albumId, userId) {
  const findAlbum = await pool.query("SELECT * FROM albums WHERE id = $1", [
    albumId,
  ]);
  if (findAlbum.rows.length === 0) {
    return {
      statusCode: 404,
      status: "fail",
      message: "album not found",
    };
  }

  const existing = await pool.query(
    "SELECT * FROM user_album_likes WHERE album_id=$1 AND user_id=$2",
    [albumId, userId]
  );

  if (existing.rows.length === 0) {
    return {
      statusCode: 400,
      status: "fail",
      message: "Anda belum menyukai album ini",
    };
  }
  await pool.query(
    "DELETE FROM user_album_likes WHERE album_id=$1 AND user_id=$2",
    [albumId, userId]
  );

  await redisClient.del(`album-likes:${albumId}`);

  return {
    statusCode: 200,
    status: "success",
    message: "Success unlike album",
  };
}

async function getAlbumLikes(albumId) {
  const cache = await redisClient.get(`album-likes:${albumId}`);
  if (cache) {
    return {
      statusCode: 200,
      status: "success",
      headers: { "X-Data-Source": "cache" },
      data: { likes: parseInt(cache, 10) },
    };
  }

  const result = await pool.query(
    "SELECT COUNT(*) as likes FROM user_album_likes WHERE album_id=$1",
    [albumId]
  );
  const likes = parseInt(result.rows[0].likes, 10);
  await redisClient.setEx(`album-likes:${albumId}`, 1800, likes.toString());

  return {
    statusCode: 200,
    status: "success",
    data: { likes },
  };
}

module.exports = {
  createAlbum,
  getAllAlbum,
  getAlbumById,
  updateAlbum,
  deleteAlbum,
  saveAlbumCover,
  likeAlbum,
  unlikeAlbum,
  getAlbumLikes,
};
