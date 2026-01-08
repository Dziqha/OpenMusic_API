/**
 * @type {import('node-pg-migrate').ColumnDefinitions | undefined}
 */


exports.up = (pgm) => {
  pgm.createTable("users", {
    id: {
      type: "VARCHAR(50)",
      primaryKey: true,
    },
    username: {
      type: "VARCHAR(256)",
      notNull: true,
      unique: true,
    },
    password: {
      type: "VARCHAR(256)",
      notNull: true,
    },
    fullname: {
      type: "VARCHAR(256)",
      notNull: true,
    },
  });
};


exports.down = (pgm) => {
  pgm.dropTable("users");
};
