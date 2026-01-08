const amqp = require("amqplib");

let connection = null;

async function connect() {
  if (connection) {
    return connection;
  }

  try {
    connection = await amqp.connect(process.env.RABBITMQ_SERVER);
    console.log(`[RabbitMQ] Connected to ${process.env.RABBITMQ_SERVER}`);
    return connection;
  } catch (err) {
    console.error("[RabbitMQ] Connection error:", err);
    throw err;
  }
}

module.exports = { connect };
