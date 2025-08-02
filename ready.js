const { Events } = require('discord.js');
const { setServerContext } = require('../../utils/context');

module.exports = {
  name: Events.ClientReady,
  once: true,
  async execute(client) {
    console.log(`✅ Ready! Logged in as ${client.user.tag}`);

    const guild = client.guilds.cache.first();
    if (guild) {
      const fetchedGuild = await guild.fetch();
      const channels = await fetchedGuild.channels.fetch();
      setServerContext(fetchedGuild.name, [...channels.values()]);
    }
  }
};
