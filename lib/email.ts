import { Linking } from 'react-native';

const SUPPORT_EMAIL = 'quiethaven.app@gmail.com';

/**
 * Opens the device mail app with a prefilled QuietHaven message.
 * Used until submissions have a backend destination.
 */
export function openSupportEmail(subject: string, body?: string) {
  const params = [`subject=${encodeURIComponent(subject)}`];

  if (body) {
    params.push(`body=${encodeURIComponent(body)}`);
  }

  Linking.openURL(
    `mailto:${SUPPORT_EMAIL}?${params.join('&')}`
  ).catch(() => {
    // Do nothing if the device has no mail app configured.
  });
}
