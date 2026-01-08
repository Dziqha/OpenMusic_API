const rabbitmqConfig = require("../../configs/rabbitmq_config");
let channelInstance;

async function getChannel() {
  if (channelInstance) return channelInstance;

  const connection = await rabbitmqConfig.connect(); 
  const channel = await connection.createChannel();
  channelInstance = channel;
  return channelInstance;
}

async function publishMessageMQ(queueName, message) {
  try {
    const channel = await getChannel();
    await channel.assertQueue(queueName, { durable: true });
    channel.sendToQueue(queueName, Buffer.from(JSON.stringify(message)), {
      persistent: true,
    });
  } catch (err) {
    console.error("[RabbitMQ] Publish error:", err.message);
  }
}

module.exports = {
  publishMessageMQ,
};
