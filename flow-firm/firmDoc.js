import crypto from 'node:crypto';
import axios from 'axios';
import dotenv from 'dotenv';
import querystring from 'node:querystring';

dotenv.config({
path:'./.env'
});

const config = {
apiUrl: "https://sandbox.flow.cl/api",
apiKey: process.env.API_KEY,
secretKey: process.env.SECRET_KEY
};

const params = {
apiKey: config.apiKey,
commerceOrder: crypto.randomUUID(),
urlConfirmation: 'https://mydomain.com/confirmation',
urlReturn: 'https://mydomain.com/payment-status',
email: 'juanperez123@gmail.com',
subject: 'Compra de articulos en tienda online',
amount: 30000
};

const secretKey = config.secretKey;
const keys = Object.keys(params);
keys.sort();

let toSign = "";
for (let i = 0; i < keys.length; i++) {
let key = keys[i];
toSign += key + params[key];
}

const signature = crypto.createHmac("sha256", secretKey).update(toSign).digest("hex");

const body = {
...params,
s: signature
};

const encodedBody = querystring.stringify(body);

axios.post(`${config.apiUrl}/payment/create`, encodedBody)
.then((response) => console.log("checkout url", `${response.data.url}?token=${response.data.token}`))
.catch((error) => console.error(error));
