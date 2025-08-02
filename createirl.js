const { SlashCommandBuilder, ChannelType, PermissionsBitField } = require('discord.js');
const fs = require('fs');
const path = require('path');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('createirl')
    .setDescription('Create the IRL category and channels based on IRL.json')
    .setDefaultMemberPermissions(PermissionsBitField.Flags.Administrator)
    .setDMPermission(false),

  async execute(interaction) {
    await interaction.deferReply({ flags: 64});
    try {
      const guild = interaction.guild;
      if (!guild) {
        return interaction.editReply('This command must be used in a server.');
      }

      // Load JSON
      const jsonPath = path.join(__dirname, '../IRL.json');
      if (!fs.existsSync(jsonPath)) {
        return interaction.editReply('IRL.json not found on the server.');
      }
      const data = JSON.parse(fs.readFileSync(jsonPath, 'utf8'));
      const channels = data.channels;
      if (!Array.isArray(channels) || channels.length === 0) {
        return interaction.editReply('No channels defined in IRL.json.');
      }

      // Create or find the "IRL" category
      let category = guild.channels.cache.find(c => c.type === ChannelType.GuildCategory && c.name === 'IRL');
      if (!category) {
        category = await guild.channels.create({
          name: 'IRL',
          type: ChannelType.GuildCategory
        });
      }

      // Iterate and create text channels
      const created = [];
      for (const entry of channels) {
        const chanName = entry.name.toLowerCase().replace(/\s+/g, '-');
        const description = entry.description || '';

        // Check if channel already exists
        let chan = guild.channels.cache.find(ch => ch.parentId === category.id && ch.name === chanName);
        if (!chan) {
          chan = await guild.channels.create({
            name: chanName,
            type: ChannelType.GuildText,
            parent: category.id,
            topic: description,
            permissionOverwrites: []
          });
          created.push(chan.name);
        }
      }

      await interaction.editReply(
        `? Created category **IRL** and ${created.length} channels: ${created.join(', ')}`
      );
    } catch (error) {
      console.error('Error in /createirl:', error);
      await interaction.editReply('? Failed to create IRL channels: ' + error.message);
    }
  }
};
