const pool = require("../../configs/database_config");
const { nanoid } = require("nanoid");

async function createSong(song) {
  const { title, year, genre, performer, duration, albumId } = song;
  const id = `song-${nanoid(16)}`;
  const result = await pool.query(
    "INSERT INTO songs (id, title, year, genre, performer, duration, album_id) VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *",
    [id, title, year, genre, performer, duration, albumId]
  );
  return {
    statusCode: 201,
    status: "success",
    data: {
      songId: result.rows[0].id,
    },
  };
}

async function getAllSong(title, performer) {
  let baseQuery = `
    SELECT DISTINCT ON (title, performer) id, title, performer
    FROM songs
  `;
  const conditions = [];
  const values = [];

  if (title) {
    values.push(`%${title}%`);
    conditions.push(`title ILIKE $${values.length}`);
  }

  if (performer) {
    values.push(`%${performer}%`);
    conditions.push(`performer ILIKE $${values.length}`);
  }

  if (conditions.length > 0) {
    baseQuery += " WHERE " + conditions.join(" AND ");
  }

  const result = await pool.query(baseQuery, values);

  return {
    statusCode: 200,
    status: "success",
    data: {
      songs: result.rows.map((song) => ({
        id: String(song.id),
        title: song.title,
        performer: song.performer,
      })),
    },
  };
}

async function getSongById(id) {
  const result = await pool.query("SELECT * FROM songs WHERE id = $1", [id]);
  if (result.rows.length === 0) {
    return {
      statusCode: 404,
      status: "fail",
      message: "song not found",
    };
  }
  return {
    statusCode: 200,
    status: "success",
    data: {
      song: result.rows[0],
    },
  };
}

async function updateSong(id, body) {
  const { title, year, genre, performer, duration, albumId } = body;
  const findSong = await pool.query("SELECT * FROM songs WHERE id = $1", [id]);
  if (findSong.rows.length === 0) {
    return {
      statusCode: 404,
      status: "fail",
      message: "song not found",
    };
  }
  await pool.query(
    "UPDATE songs SET title = $1, year = $2, genre = $3, performer = $4, duration = $5, album_id = $6 WHERE id = $7 RETURNING *",
    [title, year, genre, performer, duration, albumId, id]
  );
  return {
    statusCode: 200,
    status: "success",
    message: "Success update song",
  };
}

async function deleteSong(id) {
  const findSong = await pool.query("SELECT * FROM songs WHERE id = $1", [id]);
  if (findSong.rows.length === 0) {
    return {
      statusCode: 404,
      status: "fail",
      message: "song not found",
    };
  }
  await pool.query("DELETE FROM songs WHERE id = $1 RETURNING *", [id]);
  return {
    statusCode: 200,
    status: "success",
    message: "Success delete song",
  };
}
module.exports = {
  createSong,
  getAllSong,
  getSongById,
  updateSong,
  deleteSong,
};
