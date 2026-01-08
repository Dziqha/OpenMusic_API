/**
 * @type {import('node-pg-migrate').ColumnDefinitions | undefined}
 */


exports.up = (pgm) => {
  pgm.createTable("songs", {
    id: {
      type: "VARCHAR(50)",
      primaryKey: true,
    },
    title: {
      type: "VARCHAR(50)",
      notNull: true,
    },
    year: {
      type: "INT",
      notNull: true,
    },
    genre: {
      type: "VARCHAR(50)",
      notNull: true,
    },
    performer: {
      type: "VARCHAR(50)",
      notNull: true,
    },
    duration: {
      type: "INT",
      notNull: false,
    },
    album_id: {
      type: "VARCHAR(50)",
      notNull: false,
      references: "albums",
      referencesConstraintName: "album_id",
      onDelete: "cascade",
    },
  });

};


exports.down = (pgm) => {
  pgm.dropTable("songs");
};
