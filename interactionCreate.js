const { Events } = require('discord.js');

module.exports = {
  name: Events.InteractionCreate,
  async execute(interaction) {
    // Debug all incoming interactions
    console.log(`Received interaction of type: ${interaction.type}`);

    if (interaction.isChatInputCommand()) {
      console.log(`Processing command: ${interaction.commandName}`);
      
      const command = interaction.client.commands.get(interaction.commandName);
      
      if (!command) {
        console.error(`Command "${interaction.commandName}" not found in collection`);
        return await interaction.reply({
          content: 'Command not found!',
          ephemeral: true
        });
      }

      try {
        console.log(`Executing command: ${interaction.commandName}`);
        await command.execute(interaction);
        console.log(`Successfully executed: ${interaction.commandName}`);
      } catch (error) {
        console.error(`Error executing ${interaction.commandName}:`, error);
        if (interaction.replied || interaction.deferred) {
          await interaction.followUp({ 
            content: '? Command failed to execute!', 
            ephemeral: true 
          });
        } else {
          await interaction.reply({ 
            content: '? Command failed to execute!', 
            ephemeral: true 
          });
        }
      }
    } else if (interaction.isAutocomplete()) {
      console.log('Received autocomplete interaction');
      // Handle autocomplete if needed
    }
  }
};