import FlowPaymentProviderService from "./flow-payment-provider.service"
import { ModuleProvider, Modules } from "@medusajs/framework/utils"

export default ModuleProvider(Modules.PAYMENT, {
  services: [FlowPaymentProviderService],
})