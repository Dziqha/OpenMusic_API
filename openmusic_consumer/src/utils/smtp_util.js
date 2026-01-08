const nodemailer = require("nodemailer");

async function sendEmail(targetEmail, playlistData) {
  if (
    !playlistData ||
    !playlistData.id ||
    !playlistData.name ||
    !playlistData.songs
  ) {
    throw new Error("Invalid playlist structure");
  }

  const exportData = {
    playlist: {
      id: playlistData.id,
      name: playlistData.name,
      songs: playlistData.songs.map((song) => ({
        id: song.id,
        title: song.title,
        performer: song.performer,
      })),
    },
  };

  const fileName = `${playlistData.name.replace(/\s+/g, "_")}.json`;

  const jsonBuffer = Buffer.from(JSON.stringify(exportData, null, 2), "utf-8");

  const mailOptions = {
    from: process.env.SMTP_USER,
    to: targetEmail,
    subject: `🎶 Playlist "${playlistData.name}" dari OpenMusic`,
    text: `Halo!\n\nBerikut hasil ekspor playlist "${playlistData.name}".\n\nFile JSON terlampir dalam email ini.\n\nJumlah lagu: ${playlistData.songs.length}\n\nTerima kasih telah menggunakan OpenMusic!`,
    html: `
      <div style="font-family: Arial, sans-serif; color: #333; max-width: 600px; margin:auto;">
        <h2 style="color:#1DB954;">🎵 Playlist: ${playlistData.name}</h2>
        <p>Halo!</p>
        <p>Hasil ekspor playlist <b>${playlistData.name}</b> sudah siap.</p>
        <p>File JSON terlampir di email ini dan berisi detail lengkap playlist Anda.</p>
        <p><b>Total Lagu:</b> ${playlistData.songs.length}</p>
        <hr style="border:none; border-top:1px solid #eee; margin:20px 0;" />
        <p style="font-size:12px; color:#777;">
          Email ini dikirim otomatis oleh <b>OpenMusic</b>.
        </p>
      </div>
    `,
    attachments: [
      {
        filename: fileName,
        content: jsonBuffer,
        contentType: "application/json",
      },
    ],
  };

  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: process.env.SMTP_PORT,
    secure: false,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASSWORD,
    },
  });

  await transporter.sendMail(mailOptions);
  console.log(`[SMTP] Email berhasil dikirim ke ${targetEmail}`);
}

module.exports = { sendEmail };
