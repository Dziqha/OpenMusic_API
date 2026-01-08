/**
 * @type {import('node-pg-migrate').ColumnDefinitions | undefined}
 */

exports.up = (pgm) => {
    pgm.createTable("user_album_likes", {
        id: {
            type: "VARCHAR(50)",
            primaryKey: true,
        },
        user_id: {
            type: "VARCHAR(50)",
            notNull: true,
            references: "users",
            referencesConstraintName: "user_id",
            onDelete: "cascade",
        },
        album_id: {
            type: "VARCHAR(50)",
            notNull: true,
            references: "albums",
            referencesConstraintName: "album_id",
            onDelete: "cascade",
        },
    })
};


exports.down = (pgm) => {
    pgm.dropTable("user_album_likes");
};
