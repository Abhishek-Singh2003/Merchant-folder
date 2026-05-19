export interface WebhookConfig {
  endpointUrl: string;
  signingSecretMasked: string;
  enabled: boolean;
  retryCount: number;
  retryBackoffSeconds: number;
  events: string[];
}

const KEY = 'merchant_portal_webhook_config';

export const webhookApi = {
  async get(): Promise<WebhookConfig> {
    const raw = localStorage.getItem(KEY);
    return raw
      ? (JSON.parse(raw) as WebhookConfig)
      : {
          endpointUrl: '',
          signingSecretMasked: '',
          enabled: true,
          retryCount: 3,
          retryBackoffSeconds: 30,
          events: ['payment.success', 'refund.succeeded']
        };
  },
  async save(config: WebhookConfig): Promise<WebhookConfig> {
    localStorage.setItem(KEY, JSON.stringify(config));
    return config;
  },
  async test(config: WebhookConfig): Promise<{ ok: boolean; deliveredAt: string }> {
    await new Promise((resolve) => window.setTimeout(resolve, 700));
    return { ok: Boolean(config.endpointUrl), deliveredAt: new Date().toISOString() };
  }
};
