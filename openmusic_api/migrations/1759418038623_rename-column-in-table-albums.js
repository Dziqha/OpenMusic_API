/**
 * @type {import('node-pg-migrate').ColumnDefinitions | undefined}
 */

exports.up = (pgm) => {
  pgm.renameColumn("albums", "coverUrl", "cover_url");
};


exports.down = (pgm) => {
  pgm.renameColumn("albums", "cover_url", "coverUrl");
};
