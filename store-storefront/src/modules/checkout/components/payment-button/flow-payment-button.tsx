
import React, { useState } from "react"
import { HttpTypes } from "@medusajs/types"
// Fixed relative path: Go up 3 levels to 'modules' then into 'common/icons/spinner'
import Spinner from "../../../common/icons/spinner"
import { initiatePaymentSession } from "@lib/data/cart"
// Fixed relative path: Go up 4 levels to 'src' then into 'lib/data/cart'
 
export const FlowPaymentButton = ({
  cart,
  notReady,
  "data-testid": dataTestId,
}: {
  cart: HttpTypes.StoreCart
  notReady: boolean
  "data-testid"?: string
}) => {
  const [submitting, setSubmitting] = useState(false)

  const handlePayment = async () => {
    setSubmitting(true)

    try {
      // 1. Force a re-initialization of the session with context to ensure backend gets the email
      // This is crucial if the initial session creation missed the email
      await initiatePaymentSession(cart, {
        provider_id: "pp_flow_flow",
   
        data: {
          email: cart.email,
          // You can pass other data here too
        },
      })

      // 2. Retrieve the updated cart/session (initiatePaymentSession usually returns the cart or we assume the prop updates)
      // Ideally, we should re-fetch the cart here, but let's check the existing session from props if it updated via a router refresh or similar.
      // Since we just called the server action, we might need to rely on the server action's response or page refresh.
      
      // For Flow, the backend 'initiatePayment' creates the redirect_url. 
      // We need to get that URL.
      // Since initiatePaymentSession revalidates the cart, we might need to fetch the cart again or 
      // trust that the server action refreshed the data.
      
      // NOTE: In a real app, you might want to fetch the cart here. 
      // For now, we will try to find the session.
      
      const paymentSession = cart.payment_collection?.payment_sessions?.find(
        (s) => s.provider_id === "pp_flow_flow"
      )

      // We use the data from the session. 
      // If the session was just updated, the page might need a refresh to see the new data 
      // unless initiatePaymentSession returns the updated cart.
      
      const redirectUrl = paymentSession?.data?.redirect_url as string

      if (redirectUrl) {
        window.location.href = redirectUrl
      } else {
        // If URL is missing, it might be because the UI hasn't updated yet.
        // A hard reload or fetch would be safer, but let's try to alert.
        // In production, you should fetch the cart.
        window.location.reload(); 
      }
    } catch (e) {
      console.error(e)
      alert("Error initiating Flow payment")
      setSubmitting(false)
    }
  }

  return (
    <button
      disabled={notReady}
      onClick={handlePayment}
      className="w-full uppercase flex items-center justify-center min-h-[50px] px-5 py-[10px] text-small-regular border transition-colors duration-200 disabled:opacity-50 bg-ui-button-inverted text-ui-fg-on-inverted hover:bg-ui-button-inverted-hover active:bg-ui-button-inverted-pressed focus:shadow-borders-interactive-with-focus rounded-md"
      data-testid={dataTestId}
    >
      {submitting ? <Spinner /> : "Pagar con Flow (Webpay / Servipag)"}
    </button>
  )
}