import { AsyncLocalStorage } from "node:async_hooks";

export interface EmailRuntimeEnvironment {
  RESEND_API_KEY?: string;
  RESEND_FROM_EMAIL?: string;
  ADMIN_NOTIFICATION_EMAIL?: string;
}

const requestEnvironment =
  new AsyncLocalStorage<EmailRuntimeEnvironment>();

export function withEmailRuntimeEnvironment<T>(
  environment: EmailRuntimeEnvironment,
  callback: () => T
): T {
  return requestEnvironment.run(environment, callback);
}

export function getEmailEnvironmentValue(
  name: keyof EmailRuntimeEnvironment
): string | undefined {
  return requestEnvironment.getStore()?.[name] ?? process.env[name];
}
