const { Client, GatewayIntentBits, Collection, Partials } = require('discord.js');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

// Enhanced error handling for missing .env
if (!process.env.DISCORD_TOKEN || !process.env.CLIENT_ID || !process.env.GUILD_ID) {
  console.error('? Missing required environment variables in .env file');
  process.exit(1);
}

// Debug: Verify handler file exists
const handlerPath = path.join(__dirname, 'handlers', 'commandHandler.js');
console.log('?? Handler path:', handlerPath);
console.log('?? File exists:', fs.existsSync(handlerPath));

let commandHandler;
try {
  commandHandler = require(handlerPath);
} catch (error) {
  console.error('? Failed to load command handler:', error);
  process.exit(1);
}
const { loadCommands } = commandHandler;

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
    GatewayIntentBits.GuildMembers,
    GatewayIntentBits.DirectMessages
  ],
  partials: [
    Partials.Message,
    Partials.Channel,
    Partials.Reaction
  ]
});

// Enhanced collections with debug
client.commands = new Collection();
client.cooldowns = new Collection();
console.log('??? Collections initialized');

// Event loader with better error handling
async function loadEvents() {
  const eventsPath = path.join(__dirname, 'events');
  console.log(`?? Scanning for events in: ${eventsPath}`);

  let loadedCount = 0;
  let errorCount = 0;

  // Recursive directory scanner
  const scanDirectory = (dir) => {
    const items = fs.readdirSync(dir, { withFileTypes: true });

    for (const item of items) {
      const fullPath = path.join(dir, item.name);
      
      if (item.isDirectory()) {
        scanDirectory(fullPath); // Recurse into subdirectories
      } else if (item.name.endsWith('.js')) {
        try {
          const event = require(fullPath);
          
          if (!event.name || !event.execute) {
            console.warn(`??  Invalid event file: ${path.relative(__dirname, fullPath)}`);
            errorCount++;
            continue;
          }

          const execute = (...args) => {
            try {
              event.execute(...args, client);
            } catch (error) {
              console.error(`?? Error in ${event.name}:`, error);
            }
          };

          if (event.once) {
            client.once(event.name, execute);
          } else {
            client.on(event.name, execute);
          }
          
          console.log(`? Loaded ${event.name.padEnd(20)} from ${path.relative(__dirname, fullPath)}`);
          loadedCount++;
        } catch (error) {
          console.error(`? Failed to load ${path.relative(__dirname, fullPath)}:`, error.message);
          errorCount++;
        }
      }
    }
  };

  scanDirectory(eventsPath);
  
  console.log(`\n?? Event loading summary:`);
  console.log(`   ? Successfully loaded: ${loadedCount}`);
  console.log(`   ? Failed to load:     ${errorCount}`);
  
  if (loadedCount === 0) {
    console.error('\n?? CRITICAL: No events were loaded!');
    process.exit(1);
  }
}

// Enhanced initialization
async function init() {
  try {
    console.log('?? Loading commands...');
    loadCommands(client, path.join(__dirname, 'commands'));
    console.log('?? Loaded commands:', [...client.commands.keys()]);

    await loadEvents();
    
    console.log('?? Logging in to Discord...');
    await client.login(process.env.DISCORD_TOKEN);
    console.log(`? Logged in as ${client.user.tag}`);
    
    // Verify guild presence
    const guild = await client.guilds.fetch(process.env.GUILD_ID);
    console.log(`?? Connected to guild: ${guild.name} (${guild.id})`);
    
    // Verify command permissions
    const commands = await guild.commands.fetch();
    console.log(`??? Guild commands: ${commands.size} registered`);
  } catch (error) {
    console.error('?? Fatal initialization error:', error);
    process.exit(1);
  }
}

// Enhanced error handling
process.on('unhandledRejection', error => {
  console.error('?? Unhandled rejection:', error);
});

process.on('uncaughtException', error => {
  console.error('?? Uncaught exception:', error);
});

// Start the bot
init().then(() => {
  console.log('?? Bot is fully operational');
}).catch(error => {
  console.error('?? Critical startup failure:', error);
  process.exit(1);
});

module.exports = client;