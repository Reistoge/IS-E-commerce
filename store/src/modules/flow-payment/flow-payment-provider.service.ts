import {
  AbstractPaymentProvider,
  PaymentSessionStatus
} from "@medusajs/framework/utils"
import {
  Logger,
  RefundPaymentInput,
  RefundPaymentOutput,
  GetPaymentStatusInput,
  GetPaymentStatusOutput,
  ProviderWebhookPayload,
  WebhookActionResult,
  RetrievePaymentInput,
  RetrievePaymentOutput,
  UpdatePaymentInput,
  UpdatePaymentOutput,
  AuthorizePaymentInput,
  AuthorizePaymentOutput,
  InitiatePaymentOutput,
  InitiatePaymentInput,
} from "@medusajs/framework/types"
import { MedusaError } from "@medusajs/utils"
import { createHmac } from "node:crypto"

type Options = {
  apiKey: string
  secretKey: string
  sandbox: boolean
  storeUrl: string
}

type InjectedDependencies = {
  logger: Logger
}

interface FlowCreateResponse {
  url: string
  token: string
  flowOrder: number
}
type FlowPaymentData = {
  email?: string
  // add other custom fields you pass from the frontend
}
interface FlowStatusResponse {
  flowOrder: number
  commerceOrder: string
  requestDate: string
  status: number
  subject: string
  currency: string
  amount: number
  payer: string
  optional?: Record<string, string>
  paymentData?: any
}

export default class FlowPaymentProviderService extends AbstractPaymentProvider<Options> {
  static identifier = "flow"
  protected logger_: Logger
  protected options_: Options

  constructor(container: InjectedDependencies, options: Options) {
    super(container, options)
    this.logger_ = container.logger
    this.options_ = options

    // Validate configuration on startup
    if (!this.options_.apiKey || !this.options_.secretKey) {
      throw new MedusaError(
        MedusaError.Types.INVALID_DATA,
        "Flow Payment: apiKey or secretKey is missing in options. Check medusa-config.ts"
      )
    }
  }

  private getApiUrl() {
    return this.options_.sandbox
      ? "https://sandbox.flow.cl/api"
      : "https://www.flow.cl/api"
  }

  private signParams(params: Record<string, any>) {
    const keys = Object.keys(params).sort()
    let toSign = ""
    for (const key of keys) {
      toSign += key + params[key]
    }
    return createHmac("sha256", this.options_.secretKey)
      .update(toSign)
      .digest("hex")
  }

  private async callFlowApi<T>(endpoint: string, params: any): Promise<{ ok: boolean, data: T | any }> {
    params.s = this.signParams(params)
    const formBody = new URLSearchParams(params).toString()

    try {
      const response = await fetch(`${this.getApiUrl()}${endpoint}`, {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: formBody,
      })
      const data = await response.json()
      return { ok: response.ok, data }
    } catch (error) {
      this.logger_.error(`Flow API Error on ${endpoint}: ${error}`)
      throw error
    }
  }

  async initiatePayment(
    input: InitiatePaymentInput
  ): Promise<InitiatePaymentOutput> {
    const {
      amount,
      currency_code,
      context,// <--- This contains the 'data' passed from frontend
      

    } = input
    
    const { email } = (input.data || {}) as FlowPaymentData
     

    // const effectiveEmail = email || input.context?.customer?.email || "guest@example.com"
    const effectiveEmail = email || input.context?.customer?.email || "guest@example.com"
    this.logger_.log(`customer:  ${JSON.stringify(context?.customer)}`);



    // const effectiveEmail = email || input.context

    this.logger_.info(`Flow initiatePayment Input: ${JSON.stringify(input)}`)

    // === EMAIL RESOLUTION LOGIC ===
    // 1. Check if passed explicitly from frontend via context (data: { email: ... })
    // 2. Check if available on the Cart (input.email)
    // 3. Check if available on Customer (input.customer.email)
    // 4. Fallback to sandbox email to prevent API crash
    let customerEmail = (input.data?.email as string);

    if (!customerEmail) {
      this.logger_.warn("Flow Payment: No email found in Cart, Customer, or Context. Using sandbox fallback.")
      customerEmail = "cliente@demo.cl"
    }

    // Sanitize
    customerEmail = customerEmail.trim();

    const commerceOrder = "ord_" + Date.now()

    // Handle BigNumberInput safely
    const amountNumber = typeof amount === 'number' ? amount : Number(amount)
    const finalAmount = currency_code.toLowerCase() === 'clp'
      ? Math.round(amountNumber)
      : amountNumber

    const params: any = {
      apiKey: this.options_.apiKey,
      commerceOrder: commerceOrder,
      subject: `Orden ${commerceOrder}`,
      currency: currency_code.toUpperCase(),
      amount: finalAmount,
      email: customerEmail,
      paymentMethod: 9, // 9 = All methods
      urlConfirmation: `${this.options_.storeUrl}/hooks/payment/flow`,
      urlReturn: `${this.options_.storeUrl.replace(':9000', ':8000')}/flow/return`,
      timeout: 1800,
    }

    // Handle optional data (names, etc)
    const optionalData: Record<string, string> = {}

    if (context?.customer?.first_name) {
      optionalData.nombre = `${context?.customer?.first_name} ${context?.customer?.last_name || ''}`.trim()
    }

    if (Object.keys(optionalData).length > 0) {
      params.optional = JSON.stringify(optionalData)
    }

    const { ok, data } = await this.callFlowApi<FlowCreateResponse>("/payment/create", params)

    if (!ok || !data.token) {
      this.logger_.error(`Flow Create Error: ${JSON.stringify(data)}`)
      throw new MedusaError(
        MedusaError.Types.INVALID_DATA,
        data.message || "Failed to create Flow order"
      )
    }

    const redirectUrl = `${data.url}?token=${data.token}`

    return {
      id: commerceOrder,
      status: PaymentSessionStatus.PENDING,
      data: {
        id: commerceOrder,
        flow_token: data.token,
        flow_order: data.flowOrder,
        customer_email: customerEmail,
        redirect_url: redirectUrl
      },
    }
  }

  async authorizePayment(
    input: AuthorizePaymentInput
  ): Promise<AuthorizePaymentOutput> {
    return {
      status: PaymentSessionStatus.PENDING,
      data: input.data,
    }
  }

  async refundPayment(
    input: RefundPaymentInput
  ): Promise<RefundPaymentOutput> {
    if (!input.data) {
      throw new MedusaError(MedusaError.Types.INVALID_DATA, "Payment data is missing")
    }

    const { data, amount } = input
    const commerceOrder = data.id as string
    const receiverEmail = (data.customer_email as string || "cliente@demo.cl").trim()

    if (!commerceOrder) {
      throw new MedusaError(MedusaError.Types.INVALID_DATA, "Missing commerceOrder ID")
    }

    const amountVal = typeof amount === 'number' ? amount : Number(amount)

    const params = {
      apiKey: this.options_.apiKey,
      commerceOrder: commerceOrder,
      receiverEmail: receiverEmail,
      amount: Math.round(amountVal),
      urlCallBack: `${this.options_.storeUrl}/hooks/refund/flow`,
    }

    const { ok, data: flowResponse } = await this.callFlowApi("/refund/create", params)

    if (!ok) {
      this.logger_.error(`Flow Refund Failed: ${JSON.stringify(flowResponse)}`)
      throw new MedusaError(
        MedusaError.Types.UNEXPECTED_STATE,
        `Flow Refund failed: ${flowResponse.message}`
      )
    }

    const history = (data.refund_history as any[]) || []
    history.push({
      flow_refund_token: flowResponse.token,
      amount: amountVal,
      date: new Date().toISOString()
    })

    return {
      ...data,
      refund_history: history
    } as unknown as RefundPaymentOutput
  }

  async getPaymentStatus(
    input: GetPaymentStatusInput
  ): Promise<GetPaymentStatusOutput> {
    if (!input.data) return { status: PaymentSessionStatus.PENDING }

    const { data } = input
    const flowToken = data.flow_token as string

    if (!flowToken) return { status: PaymentSessionStatus.PENDING }

    const params = {
      apiKey: this.options_.apiKey,
      token: flowToken
    }

    try {
      const { ok, data: statusData } = await this.callFlowApi<FlowStatusResponse>("/payment/getStatus", params)

      if (!ok) return { status: PaymentSessionStatus.PENDING }

      switch (statusData.status) {
        case 2:
          return { status: PaymentSessionStatus.CAPTURED }
        case 3:
        case 4:
          return { status: PaymentSessionStatus.CANCELED }
        default:
          return { status: PaymentSessionStatus.PENDING }
      }
    } catch (e) {
      return { status: PaymentSessionStatus.PENDING }
    }
  }

  async retrievePayment(input: RetrievePaymentInput): Promise<RetrievePaymentOutput> {
    return input || {}
  }

  async updatePayment(input: UpdatePaymentInput): Promise<UpdatePaymentOutput> {
    return input.data || {}
  }

  async capturePayment(input: { data: Record<string, unknown> }): Promise<Record<string, unknown>> {
    return input.data
  }

  async cancelPayment(input: { data: Record<string, unknown> }): Promise<Record<string, unknown>> {
    return input.data
  }

  async deletePayment(input: { data: Record<string, unknown> }): Promise<Record<string, unknown>> {
    return input.data
  }

  async getPaymentData(input: { data: Record<string, unknown> }): Promise<Record<string, unknown>> {
    return input.data
  }

  async getWebhookActionAndData(
    payload: ProviderWebhookPayload["payload"]
  ): Promise<WebhookActionResult> {
    return {
      action: "not_supported",
    }
  }
}