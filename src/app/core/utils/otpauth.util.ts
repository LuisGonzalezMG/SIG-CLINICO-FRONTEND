export function extraerSecretoOtpauth(otpauthUrl: string): string | null {
  try {
    return new URL(otpauthUrl.replace('otpauth://', 'https://')).searchParams.get('secret');
  } catch {
    return null;
  }
}
