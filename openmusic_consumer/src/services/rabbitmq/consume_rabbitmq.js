const rabbitmqConfig = require("../../configs/rabbitmq_config");

async function consumeMessageMQ(queueName, callback) {
  const connection = await rabbitmqConfig.connect();
  const channel = await connection.createChannel();
  await channel.assertQueue(queueName, { durable: true });

  channel.consume(queueName, async (msg) => {
    if (!msg) return;
    const data = JSON.parse(msg.content.toString());

    try {
      await callback(data);
      channel.ack(msg);
    } catch (err) {
      console.error(`[RabbitMQ] Error processing message:`, err);
      channel.nack(msg, false, false);
    }
  });

  console.log(`[RabbitMQ] Consumer listening on queue '${queueName}'...`);
}

module.exports = {
  consumeMessageMQ,
};
