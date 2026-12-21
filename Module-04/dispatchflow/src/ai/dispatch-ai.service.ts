import { Injectable, Logger } from '@nestjs/common';

@Injectable()
export class DispatchAiService {
  private readonly logger = new Logger(DispatchAiService.name);

  async estimateEta(origin: string, destination: string, weightKg: number) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 2500);
    const url = process.env.AI_SERVICE_URL;

    try {
      if (!url) throw new Error('AI_SERVICE_URL not configured');
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ origin, destination, weightKg }),
        signal: controller.signal,
      });
      if (!res.ok) throw new Error(`AI HTTP ${res.status}`);
      return await res.json();
    } catch (err) {
      this.logger.warn(`AI fallback triggered: ${(err as Error).message}`);
      return {
        source: 'fallback',
        estimatedMinutes: 120 + Math.min(Math.round(weightKg * 2), 180),
        riskLevel: weightKg > 50 ? 'MEDIUM' : 'LOW',
      };
    } finally {
      clearTimeout(timeout);
    }
  }
}
