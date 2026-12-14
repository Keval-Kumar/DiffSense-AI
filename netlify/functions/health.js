export async function handler() {
  return {
    statusCode: 200,
    headers: {
      'Content-Type': 'application/json',
      'Cache-Control': 'no-store',
    },
    body: JSON.stringify({
      status: 'ok',
      service: 'DiffSense AI',
      timestamp: new Date().toISOString(),
      engines: ['document-nlp', 'universal-code-diff'],
      semanticConfigured: Boolean(process.env.SEMANTIC_API_URL),
    }),
  };
}
