const { SlashCommandBuilder, ChannelType } = require('discord.js');
const axios = require('axios');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('irl')
    .setDescription('Fetches spicy RealBooru content based on a tag')
    .addStringOption(option =>
      option
        .setName('tag')
        .setDescription('The tag to search for (e.g., cosplay, candid)')
        .setRequired(true)
    ),

  async execute(interaction) {
    // Check if command is used in NSFW channel
    if (interaction.channel.type !== ChannelType.GuildText || !interaction.channel.nsfw) {
      return interaction.reply({
        content: '?? This command can only be used in NSFW channels, sweetie.',
        ephemeral: true,
      });
    }

    const tagInput = interaction.options.getString('tag');
    // Sanitize input: lowercase, replace spaces with underscore, remove invalid chars
    const tag = tagInput.toLowerCase().replace(/\s+/g, '_').replace(/[^a-z0-9_]/g, '');

    try {
      const response = await axios.get('https://realbooru.com/index.php', {
        params: {
          page: 'dapi',
          s: 'post',
          q: 'index',
          json: 1,
          limit: 100,
          tags: tag,
        },
        headers: {
          'User-Agent': 'DiscordBot (irlbot/1.0)',
        },
      });

      // Check for XML error response
      if (typeof response.data === 'string' && response.data.includes('success="false"')) {
        console.log('API error response:', response.data);
        return interaction.reply({
          content: `The RealBooru API is currently offline and may be down indefinitely. Browse manually at https://realbooru.com for now, you naughty thing ??`,
          ephemeral: true,
        });
      }

      const posts = response.data;

      if (!posts || !Array.isArray(posts) || posts.length === 0) {
        return interaction.reply({
          content: `No spicy content found for **${tagInput}**. Try another tag, you cheeky devil ??`,
          ephemeral: true,
        });
      }

      // Log full response and selected post to debug
      console.log('Full API response:', JSON.stringify(response.data, null, 2));
      const post = posts[Math.floor(Math.random() * posts.length)];
      console.log('Selected post:', post);

      // Try common field names for image URL
      const possibleFields = ['file_url', 'image', 'source', 'media_url', 'url', 'image_url'];
      let fileUrl = null;
      for (const field of possibleFields) {
        if (post[field]) {
          fileUrl = post[field];
          break;
        }
      }

      // If URL is relative, prepend base URL
      if (fileUrl && !fileUrl.startsWith('http')) {
        fileUrl = `https://realbooru.com${fileUrl.startsWith('/') ? '' : '/'}${fileUrl}`;
      }

      if (!fileUrl) {
        return interaction.reply({
          content: `No valid image URL found for **${tagInput}**. API response logged. Try another tag.`,
          ephemeral: true,
        });
      }

      // Reply with two messages: first spicy text, then URL for embed
      await interaction.reply({
        content: `Here's some hot **${tagInput}** content, just for you ??`,
      });
      await interaction.followUp(fileUrl);

    } catch (error) {
      console.error('Error fetching RealBooru content:', error);
      if (!interaction.replied) {
        return interaction.reply({
          content: `Oops, something went wrong fetching that spicy content... The RealBooru API may be offline. Try again later, love ??`,
          ephemeral: true,
        });
      }
    }
  },
};
