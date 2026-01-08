/**
 * @type {import('node-pg-migrate').ColumnDefinitions | undefined}
 */

exports.up = (pgm) => {
  pgm.createTable("playlist_songs", {
    id: {
      type: "VARCHAR(50)",
      primaryKey: true,
    },
    playlist_id: {
      type: "VARCHAR(50)",
      notNull: true,
      references: "playlists",
      referencesConstraintName: "playlist_id",
      onDelete: "cascade",
    },
    song_id: {
      type: "VARCHAR(50)",
      notNull: true,
      references: "songs",
      referencesConstraintName: "song_id",
      onDelete: "cascade",
    },
  });
 
};

exports.down = (pgm) => {
  pgm.dropTable("playlist_songs");
};
