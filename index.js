require("dotenv").config();

const fs = require("fs");

const { Client, GatewayIntentBits } = require("discord.js");

const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.MessageContent
    ]
});

function loadWallets() {
    return JSON.parse(fs.readFileSync("wallets.json", "utf8"));
}

function saveWallets(wallets) {
    fs.writeFileSync("wallets.json", JSON.stringify(wallets, null, 4));
}

client.once("ready", () => {
    console.log(`Connecté en tant que ${client.user.tag}`);
});

client.on("messageCreate", async (message) => {

    if (message.author.bot) return;

    const wallets = loadWallets();

    // !balance
    if (message.content === "!balance") {

        const userId = message.author.id;

        if (!wallets[userId]) {
            wallets[userId] = 0;
            saveWallets(wallets);
        }

        message.reply(`💰 Ton solde est de ${wallets[userId]}€`);
    }

// !addmoney
if (message.content.startsWith("!addmoney")) {

    // Vérifie si admin
    if (!message.member.permissions.has("Administrator")) {
        return message.reply("❌ Tu n'as pas la permission.");
    }

    const args = message.content.split(" ");

    const amount = parseFloat(args[1]);

    if (isNaN(amount) || amount <= 0) {
        return message.reply("❌ Montant invalide");
    }

    const mentionedUser = message.mentions.users.first();

    if (!mentionedUser) {
        return message.reply("❌ Mentionne un utilisateur.");
    }

    const userId = mentionedUser.id;

    if (!wallets[userId]) {
        wallets[userId] = 0;
    }

    wallets[userId] += amount;

    saveWallets(wallets);

    message.reply(`✅ ${amount}€ ajoutés au wallet de ${mentionedUser.username}`);
}

// !removemoney
if (message.content.startsWith("!removemoney")) {

    // Vérifie si admin
    if (!message.member.permissions.has("Administrator")) {
        return message.reply("❌ Tu n'as pas la permission.");
    }

    const args = message.content.split(" ");

    const amount = parseFloat(args[1]);

    if (isNaN(amount) || amount <= 0) {
        return message.reply("❌ Montant invalide");
    }

    const mentionedUser = message.mentions.users.first();

    if (!mentionedUser) {
        return message.reply("❌ Mentionne un utilisateur.");
    }

    const userId = mentionedUser.id;

    if (!wallets[userId]) {
        wallets[userId] = 0;
    }

    if (wallets[userId] < amount) {
        return message.reply("❌ Cet utilisateur n'a pas assez d'argent.");
    }

    wallets[userId] -= amount;

    saveWallets(wallets);

    message.reply(`✅ ${amount}€ retirés du wallet de ${mentionedUser.username}`);
}
// !wallets
if (message.content === "!wallets") {

    // Vérifie si admin
    if (!message.member.permissions.has("Administrator")) {
        return message.reply("❌ Tu n'as pas la permission.");
    }

    if (Object.keys(wallets).length === 0) {
        return message.reply("❌ Aucun wallet trouvé.");
    }

    let walletList = "💰 Liste des wallets :\n\n";

    for (const userId in wallets) {

        let user;

        try {
            user = await client.users.fetch(userId);
        } catch {
            user = { username: "Utilisateur inconnu" };
        }

        walletList += `👤 ${user.username} : ${wallets[userId]}€\n`;
    }

    message.reply(walletList);
}
});

client.login(process.env.TOKEN);