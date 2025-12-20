import { createHmac } from "node:crypto";

const secretKey = "e8cb63b388bbf6625477ff23c8c60bf0c3a93669";
const params = {
  apiKey: "2BF28BCE-8FD8-4673-81F6-6B2B96LB795D",
};

const body = {
  apiKey: params.apiKey,
  commerceOrder: "ORD-12345",
  subject: "Compra de prueba",
  currency: "CLP",
  amount: 15000,
  email: "ferranroj@gmail.com",
  paymentMethod: 9, // 9 = todos los medios de pago
  urlConfirmation: "https://tu-sitio.com/flow/confirmacion",
  urlReturn: "https://tu-sitio.com/flow/retorno",
  optional: JSON.stringify({ rut: "11111111-1", nombre: "Juan Pérez" }),
  timeout: 600, // 10 minutos
};

 
const keys = Object.keys(body).sort();
let toSign = "";
for (const key of keys) {
  toSign += key + body[key];
}
const signature = createHmac("sha256", secretKey).update(toSign).digest("hex");

body.s = signature;
const formBody = new URLSearchParams(body).toString()
try {
  const response = await fetch(`https://sandbox.flow.cl/api/payment/create`, {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: formBody
  });

  if (!response.ok) {
    if (![200, 400, 401].includes(response.status)) {
      throw new Error(
        `Unexpected error occurred. HTTP_CODE: ${response.status}`
      );
    }
  }

  const data = await response.text();
  console.log(data);
} catch (error) {
  console.error(`Error: ${error.message}`);
}
