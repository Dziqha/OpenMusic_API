/**
 * @type {import('node-pg-migrate').ColumnDefinitions | undefined}
 */

exports.up = (pgm) => {
  pgm.createTable("authentications", {
    id: {
      type: "VARCHAR(256)",
      primaryKey: true,
    },
    refresh_token: {
      type: "VARCHAR(256)",
      notNull: true,
    },
  });
};


exports.down = (pgm) => {
  pgm.dropTable("authentications");
};
