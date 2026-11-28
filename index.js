const {
  Client,
  GatewayIntentBits,
  EmbedBuilder
} = require("discord.js");

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMembers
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

  // Kode embed dan pengiriman pesan tetap di sini
});
  const channel = member.guild.channels.cache.get(
    process.env.WELCOME_CHANNEL_ID
  );

  if (!channel) return;

  const embed = new EmbedBuilder()
    .setColor(0x1677C8)
    .setTitle("Selamat datang di server Equator Garage")
    .setDescription(
      `Sebelum menjadi member **Eqtr**, ikuti beberapa langkah berikut dulu yaa <:emoji_22:1533457439356096664>\n\n` +
      `┃ **Baca peraturan kami**\n` +
      `» <#1519209045221703810>\n` +
      `┃ **Daftarkan dirimu**\n` +
      `» <#1551889625742573650>\n` +
      `┃ **Isi Formulir dan ikuti Verifikasi**\n` +
      `» [Klik di sini](https://discord.com/channels/1519208503561031731/1553734849251254453)\n` +
      `┃ **Open cam & say hallo!**\n\n` +
      `Jangan ragu untuk nimbrung dan join voice, *chill*~~`
    )
    .setImage(
      "https://cdn.discordapp.com/attachments/1519213189328277664/1563046769577951242/20261023_112912.png"
    );

  await channel.send({
    content: `Selamat datang ${member} di **EQTR**!`,
    embeds: [embed]
  });
});

client.login(process.env.DISCORD_BOT_TOKEN);
