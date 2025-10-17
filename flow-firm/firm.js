import { createHmac } from "node:crypto";
 
// === 1. Configuración ===
const FLOW_API_URL = "https://sandbox.flow.cl/api/payment/create";
const API_KEY = "2BF28BCE-8FD8-4673-81F6-6B2B96LB795D";
const SECRET_KEY = "e8cb63b388bbf6625477ff23c8c60bf0c3a93669"; // tu secretKey entregada por Flow

// === 2. Parámetros de la orden ===
const params = {
  apiKey: API_KEY,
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

// === 3. Generar firma ("s") ===
// Se concatenan los pares clave + valor en orden alfabético
const keys = Object.keys(params).sort();
let toSign = "";
for (const key of keys) {
  toSign += key + params[key];
}

const signature = createHmac("sha256", SECRET_KEY)
  .update(toSign)
  .digest("hex");

params.s = signature; // se agrega la firma al objeto

// === 4. Preparar el cuerpo del POST (form-urlencoded) ===
const formBody = new URLSearchParams(params).toString();

// === 5. Enviar la solicitud ===
try {
  const response = await fetch(FLOW_API_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: formBody,
  });

  if (!response.ok) {
    console.error(`Error HTTP: ${response.status}`);
  }

  const data = await response.json();

  console.log("Respuesta de Flow:", data);

  // === 6. Construir URL del checkout ===
  const checkoutUrl = `${data.url}?token=${data.token}`;
  console.log("Redirigir al cliente a:", checkoutUrl);

} catch (error) {
  console.error("Error al crear la orden:", error);
}
