const TelegramBot = require('node-telegram-bot-api');
const crypto = require('crypto');

const token = "8692556162:AAEDffKMqYS7SqCReq4o0l7lMhKfiyJNxNo";
const bot = new TelegramBot(token, { polling: true });

// 1️⃣ Обработчик команды /start
bot.onText(/\/start/, (msg) => {
    bot.sendMessage(msg.chat.id, "Выберите товар", {
        reply_markup: {
            inline_keyboard: [
                [{ text: "Билет — 200 грн", callback_data: "ticket" }],
                [{ text: "Донат — 100 грн", callback_data: "donate" }]
            ]
        }
    });
});

// 2️⃣ Функция для генерации ссылки на оплату
function createPaymentLink(price, productName) {
    const merchantAccount = "test_merch_n1";
    const merchantSecret = "test_secret";
    const orderReference = "order_" + Date.now();
    const orderDate = Math.floor(Date.now() / 1000);
    const currency = "UAH";

    const signatureString = `${merchantAccount};example.com;${orderReference};${orderDate};${price};${currency};${productName};1;${price}`;
    const merchantSignature = crypto.createHmac("md5", merchantSecret).update(signatureString).digest("hex");

    return `https://secure.wayforpay.com/pay?merchantAccount=${merchantAccount}&orderReference=${orderReference}&amount=${price}&currency=${currency}&merchantSignature=${merchantSignature}`;
}

// 3️⃣ Обработчик нажатий на кнопки
bot.on("callback_query", (query) => {
    const chatId = query.message.chat.id;

    if (query.data === "ticket") {
        const link = createPaymentLink(200, "Билет");
        bot.sendMessage(chatId, "Нажмите 'Оплатить' для покупки билета", {
            reply_markup: {
                inline_keyboard: [[{ text: "Оплатить", url: link }]]
            }
        });
    } else if (query.data === "donate") {
        const link = createPaymentLink(100, "Донат");
        bot.sendMessage(chatId, "Нажмите 'Оплатить' для доната", {
            reply_markup: {
                inline_keyboard: [[{ text: "Оплатить", url: link }]]
            }
        });
    }
});