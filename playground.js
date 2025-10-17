const secretKey = "e8cb63b388bbf6625477ff23c8c60bf0c3a93669";
const params = {
  apiKey: "2BF28BCE-8FD8-4673-81F6-6B2B96LB795D",
};
 
const body = {
      amount: 0,
      apiKey: params.apiKey,
      commerceOrder: "string",
      email: "user@example.com",
      subject: "string",
      paymentMethod: 0,
      urlConfirmation: "http://example.com",
      urlReturn: "http://example.com",
}


let toSign = Object.entries(body).sort().map(([key,value]) => key+value).reduce((a,b) => a+b);
const signature = createHmac("sha256", secretKey).update(toSign).digest("hex");
