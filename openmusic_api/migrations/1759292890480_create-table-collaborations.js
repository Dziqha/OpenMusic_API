/**
 * @type {import('node-pg-migrate').ColumnDefinitions | undefined}
 */

exports.up = (pgm) => {
  pgm.createTable("collaborations", {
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
    user_id: {
      type: "VARCHAR(50)",
      notNull: true,
      references: "users",
      referencesConstraintName: "user_id",
      onDelete: "cascade",
    },
  });
};


exports.down = (pgm) => {
  pgm.dropTable("collaborations");
};
