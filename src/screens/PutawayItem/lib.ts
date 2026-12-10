type PutawayResult = {
  message?: string;
  error?: boolean;
  errorMessage?: string;
};

/**
 * The text to show once creating a putaway ends: the server's reason when it failed (or a generic one), otherwise
 * the success message. Never empty on error: ToastAndroid.show with no text crashes the app.
 */
export function putawayResultMessage({ message, error, errorMessage }: PutawayResult): string | undefined {
  if (error) {
    return errorMessage || 'Unable to create the putaway';
  }
  return message;
}
