// commands/fun/captcha.js
const { SlashCommandBuilder } = require('discord.js');
const path = require('path');
const { generateCaptcha } = require('../../utils/captcha');
module.exports = {
  data: new SlashCommandBuilder()
    .setName('captcha')
    .setDescription('Generate a simple CAPTCHA image'),
  
  async execute(interaction) {
    const text = Math.random().toString(36).substring(2, 8).toUpperCase();
    const outFile = path.join(__dirname, '../../captchas', `${text}.png`);

    try {
      await generateCaptcha(text, outFile);
      await interaction.reply({ files: [outFile] });
    } catch (err) {
      console.error('Captcha generation failed:', err);
      await interaction.reply({ content: 'Failed to generate CAPTCHA.', ephemeral: true });
    }
  },
};
