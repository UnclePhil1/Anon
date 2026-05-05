export function mapUmbraError(err: unknown): string {
  if (err instanceof Error) {
    const maybeStage = (err as Error & { stage?: string }).stage;
    if (maybeStage) {
      return `Umbra error at stage "${maybeStage}": ${err.message}`;
    }
    return err.message;
  }
  return 'Unknown Umbra error';
}
