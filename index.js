const {
  Client,
  GatewayIntentBits,
  Partials,
  EmbedBuilder,
  AuditLogEvent
} = require("discord.js");

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMembers,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent
  ],
  partials: [
    Partials.Message,
    Partials.Channel,
    Partials.GuildMember,
    Partials.User
  ]
});

client.once("ready", () => {
  console.log(`Bot aktif sebagai ${client.user.tag}`);
});

client.on("guildMemberAdd", async (member) => {
  console.log(`Anggota baru terdeteksi: ${member.user.tag}`);

  const channel = member.guild.channels.cache.get(
    process.env.WELCOME_CHANNEL_ID
  );

  if (!channel) {
    console.log("ERROR: Channel welcome tidak ditemukan!");
    return;
  }

  console.log(`Channel ditemukan: ${channel.name}`);

  const embed = new EmbedBuilder()
    .setColor(0x1677C8)
    .setTitle("Selamat datang di server Equator Garage")
    .setDescription(
      `Sebelum menjadi member **Eqtr**, ikuti beberapa langkah berikut dulu yaa <:emoji_22:1533457439356096664>\\n\\n` +
      `┃ **Baca peraturan kami**\\n` +
      `» <#1519209045221703810>\\n` +
      `┃ **Daftarkan dirimu**\\n` +
      `» <#1551889625742573650>\\n` +
      `┃ **Isi Formulir dan ikuti Verifikasi**\\n` +
      `» https://discord.com/channels/1519208503561031731/1553734849251254453\\n` +
      `┃ **Open cam & say hallo!**\\n\\n` +
      `Jangan ragu untuk nimbrung dan join voice, *chill*~~`
    )
    .setImage(
      "https://cdn.discordapp.com/attachments/1519213189328277664/1563046769577951242/20261023_112912.png"
    );

  try {
    await channel.send({
      content: `Selamat datang ${member} di **EQTR**!`,
      embeds: [embed]
    });

    console.log("Pesan welcome berhasil dikirim!");
  } catch (error) {
    console.error("Gagal mengirim welcome:", error);
  }
});

client.on("messageDelete", async (message) => {
  try {
    if (!message.guild) return;

    const logChannelId = process.env.MESSAGE_LOG_CHANNEL_ID;
    if (!logChannelId) {
      console.log("MESSAGE_LOG_CHANNEL_ID belum diatur.");
      return;
    }

    const logChannel = message.guild.channels.cache.get(logChannelId);
    if (!logChannel || !logChannel.isTextBased()) {
      console.log("Channel message log tidak ditemukan atau bukan channel teks.");
      return;
    }

    if (message.partial) {
      try {
        await message.fetch();
      } catch {
        // Pesan yang tidak tersimpan di cache mungkin tidak bisa dipulihkan.
      }
    }

    const author = message.author;
    const content = message.content?.trim() || "*Isi pesan tidak tersedia (pesan tidak tersimpan di cache atau hanya berisi media).*";

    let deletedBy = "Tidak diketahui";
    try {
      await new Promise(resolve => setTimeout(resolve, 1500));
      const logs = await message.guild.fetchAuditLogs({
        type: AuditLogEvent.MessageDelete,
        limit: 6
      });

      const entry = logs.entries.find(entry =>
        entry.target?.id === author?.id &&
        entry.extra?.channel?.id === message.channelId &&
        Date.now() - entry.createdTimestamp < 10000
      );

      if (entry?.executor) deletedBy = `${entry.executor.tag} (${entry.executor.id})`;
    } catch (error) {
      console.log("Audit log tidak dapat dibaca:", error.message);
    }

    const embed = new EmbedBuilder()
      .setColor(0xE53935)
      .setTitle("MESSAGE DELETED")
      .addFields(
        {
          name: "Author",
          value: author ? `${author}\\n${author.tag} (${author.id})` : "Tidak diketahui",
          inline: true
        },
        {
          name: "Channel",
          value: `${message.channel}\\n${message.channel?.name || "Tidak diketahui"}`,
          inline: true
        },
        {
          name: "Deleted by",
          value: deletedBy,
          inline: false
        },
        {
          name: "Message",
          value: content.slice(0, 1024),
          inline: false
        }
      )
      .setFooter({ text: `Message ID: ${message.id}` })
      .setTimestamp();

    if (author?.displayAvatarURL) {
      embed.setThumbnail(author.displayAvatarURL({ size: 128 }));
    }

    await logChannel.send({ embeds: [embed] });
  } catch (error) {
    console.error("Gagal mengirim message delete log:", error);
  }
});

client.login(process.env.DISCORD_BOT_TOKEN);
