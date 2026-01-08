require("dotenv").config();
const express = require("express");
const app = express();
const rabbitmq = require("./src/configs/rabbitmq_config");
const consumeController = require("./src/controllers/consume_controller");

rabbitmq.connect();

consumeController.ConsumeMessageHandler();

const port = process.env.PORT;
app.use(express.json());
app.listen(port, () => console.log(`Openmusic Consumer Listening on port ${port}`));