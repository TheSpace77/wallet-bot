require("dotenv").config();

const fs = require("fs");

const express = require("express");
const app = express();

app.use(express.json());

const { Client, GatewayIntentBits, PermissionsBitField } = require("discord.js");

const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.MessageContent
    ]
});

// =========================
// WALLET FUNCTIONS
// =========================

function loadWallets() {
    return JSON.parse(fs.readFileSync("wallets.json", "utf8"));
}

function saveWallets(wallets) {
    fs.writeFileSync("wallets.json", JSON.stringify(wallets, null, 4));
}

// =========================
// BOT READY
// =========================

client.once("ready", () => {
    console.log(`Connecté en tant que ${client.user.tag}`);
});

// =========================
// DISCORD COMMANDS
// =========================

client.on("messageCreate", async (message) => {

    if (message.author.bot) return;

    const wallets = loadWallets();

    // =========================
    // !balance
    // =========================

    if (message.content === "!balance") {

        const userId = message.author.id;

        if (!wallets[userId]) {
            wallets[userId] = 0;
            saveWallets(wallets);
        }

        message.reply(`💰 Ton solde est de ${wallets[userId]}€`);
    }

    // =========================
    // !addmoney
    // =========================

    if (message.content.startsWith("!addmoney")) {

        // Vérifie admin
        if (!message.member.permissions.has(PermissionsBitField.Flags.Administrator)) {
            return message.reply("❌ Tu n'as pas la permission.");
        }

        const args = message.content.split(" ");
        const amount = parseFloat(args[1]);
        const user = message.mentions.users.first();

        if (!user) {
            return message.reply("❌ Mentionne un utilisateur.");
        }

        if (isNaN(amount)) {
            return message.reply("❌ Montant invalide.");
        }

        if (!wallets[user.id]) {
            wallets[user.id] = 0;
        }

        wallets[user.id] += amount;

        saveWallets(wallets);

        message.reply(`✅ +${amount}€ ajouté au wallet de ${user.username}`);
    }

});

// =========================
// PAYPAL WEBHOOK
// =========================

app.post("/paypal-webhook", (req, res) => {

    const wallets = loadWallets();

    const event = req.body;

    console.log("Webhook reçu :", event);

    // Simulation temporaire
    const amount = parseFloat(event.amount);
    const userId = event.userId;

    if (!amount || !userId) {
        return res.sendStatus(400);
    }

    if (!wallets[userId]) {
        wallets[userId] = 0;
    }

    wallets[userId] += amount;

    saveWallets(wallets);

    console.log(`✅ ${amount}€ ajoutés au wallet de ${userId}`);

    res.sendStatus(200);
});

// =========================
// START EXPRESS SERVER
// =========================

app.listen(3000, () => {
    console.log("Webhook PayPal actif sur le port 3000");
});

// =========================
// LOGIN BOT
// =========================

client.login(process.env.TOKEN);