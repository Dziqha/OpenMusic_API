require("dotenv").config();
const express = require("express");
const app = express();
const database = require("./src/configs/database_config");
const redis = require("./src/configs/redis_config");
const awsStorage = require("./src/configs/aws_config");
const rabbitmq = require("./src/configs/rabbitmq_config");
const albumRoute = require("./src/routes/album_route");
const songRoute = require("./src/routes/song_route");
const userRoute = require("./src/routes/user_route");
const playlistRoute = require("./src/routes/playlist_route");
const collaboratorRoute = require("./src/routes/collaborator_route");
const exportPlaylistRoute = require("./src/routes/exportPlaylist_route");
const authenticateToken = require("./src/middlewares/auth_middleware");

database.connect();
redis.connect();
rabbitmq.connect();
awsStorage.connect();

const port = process.env.PORT;

app.use(express.json());
app.use("/albums", albumRoute);
app.use("/songs", songRoute);
app.use(userRoute);
app.use("/playlists", authenticateToken, playlistRoute);
app.use("/collaborations", authenticateToken, collaboratorRoute);
app.use("/export", authenticateToken, exportPlaylistRoute);
app.listen(port, () => {
  console.log(`OpenMusicAPI listening on port ${port}`);
});
