const express = require('express');
const bodyParser = require('body-parser');
const crypto = require('crypto');

const app = express();
app.use(bodyParser.urlencoded({ extended: true }));

const PORT = process.env.PORT || 3000;

// Страница оплаты WayForPay
app.get('/pay', (req, res) => {
    const amount = req.query.amount || 200;
    const product = req.query.product || "Билет";
    const merchantAccount = "test_merch_n1"; // тестовый аккаунт
    const merchantSecret = "test_secret";
    const orderReference = "order_" + Date.now();
    const orderDate = Math.floor(Date.now() / 1000);
    const currency = "UAH";

    const signatureString = `${merchantAccount};example.com;${orderReference};${orderDate};${amount};${currency};${product};1;${amount}`;
    const merchantSignature = crypto.createHmac('md5', merchantSecret).update(signatureString).digest('hex');

    res.send(`
        <form id="payForm" action="https://secure.wayforpay.com/pay" method="POST">
            <input type="hidden" name="merchantAccount" value="${merchantAccount}" />
            <input type="hidden" name="orderReference" value="${orderReference}" />
            <input type="hidden" name="orderDate" value="${orderDate}" />
            <input type="hidden" name="amount" value="${amount}" />
            <input type="hidden" name="currency" value="${currency}" />
            <input type="hidden" name="productName[]" value="${product}" />
            <input type="hidden" name="productPrice[]" value="${amount}" />
            <input type="hidden" name="productCount[]" value="1" />
            <input type="hidden" name="merchantSignature" value="${merchantSignature}" />
        </form>
        <script>document.getElementById('payForm').submit();</script>
    `);
});

// Webhook WayForPay
app.post('/wfp-webhook', bodyParser.json(), (req, res) => {
    console.log("Webhook:", req.body);
    res.send({ reply: "OK" });
});

app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
