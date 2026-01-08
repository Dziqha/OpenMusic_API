/**
 * @type {import('node-pg-migrate').ColumnDefinitions | undefined}
 */

exports.up = (pgm) => {
  pgm.addColumns("albums", {
    coverUrl: {
      type: "TEXT",
      notNull: false,
      default: null,
    },
  });
};


exports.down = (pgm) => {
  pgm.dropColumns("albums", ["coverUrl"]);
};
