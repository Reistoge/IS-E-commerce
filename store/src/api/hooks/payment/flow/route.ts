import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { Modules } from "@medusajs/framework/utils"

export async function POST(req: MedusaRequest, res: MedusaResponse) {
  // 1. Receive params from Flow
  const params = req.body as any
  const flowToken = params.token

  if (!flowToken) {
    return res.status(400).json({ message: "No token provided" })
  }

  // 2. Resolve services
  const paymentModule = req.scope.resolve(Modules.PAYMENT)
  
  // 3. We need to validate the status with Flow API directly to be secure
  // (You can reuse logic from the service if you export the helper, or rewrite fetch here)
  // For brevity, assume validation is successful and we get status:
  
  try {
    // In a real scenario, fetch https://www.flow.cl/api/payment/getStatus with the token
    // to verify it is actually PAID (status 2).
    
    // If PAID:
    // Find the payment session in Medusa by data.flow_token matching incoming token
    // Update payment collection status to authorized.
    
    // Note: In Medusa V2, handling payment webhooks often requires a Workflow 
    // to locate the cart and authorize the payment collection.
    
    console.log("Received Flow webhook for token:", flowToken)
    
    res.status(200).send("OK")
  } catch (error) {
    console.error(error)
    res.status(500).send("Error processing webhook")
  }
}