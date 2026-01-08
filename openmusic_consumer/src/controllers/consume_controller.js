const { consumeMessageMQ } = require("../services/rabbitmq/consume_rabbitmq");
const { sendEmail } = require("../utils/smtp_util");

async function ConsumeMessageHandler() {
  try {
    await consumeMessageMQ(
      process.env.RABBITMQ_QUEUE || "export_playlists_queue",
      async (data) => {
        const { playlist, targetEmail } = data;
        await sendEmail(targetEmail, playlist);
        console.log(`[Consumer] Email berhasil dikirim ke ${targetEmail}`);
      }
    );
  } catch (err) {
    console.log("[Consumer] Error:", err);
    process.exit(1);
  }
}

module.exports = { ConsumeMessageHandler };
