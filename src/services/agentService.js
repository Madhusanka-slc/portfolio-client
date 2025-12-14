// ============================================================================
// FILE 3: src/services/agentService.js
// ============================================================================
/**
 * agentService.js
 * ------------------------------------------------------------------
 * Simplified service that calls the backend /generate endpoint.
 * No prompts, no agent logic - everything is handled by the server.
 */

const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:3001';

export const agentService = {
  cache: new Map(),

  // Normalize targetKey to match DOM IDs
  normalizeTargetKey(targetKey, category) {
    if (!targetKey) return null;
    
    if (targetKey.match(/^(project|blog|experience)-\d+$/)) {
      return targetKey;
    }
    
    const num = targetKey.match(/\d+/)?.[0];
    if (num && category) {
      const prefix = category === 'project' ? 'project' : 
                     category === 'blog' ? 'blog' : 'experience';
      return `${prefix}-${num}`;
    }
    
    return targetKey;
  },

  // Ask the backend agent
  async ask(userInput, threadId = 'default') {
    const cacheKey = this.getCacheKey(userInput, threadId);
    const cached = this.cache.get(cacheKey);
    if (cached) return cached;

    try {
      const response = await this.callBackend(userInput, threadId);
      
      // Validate structure
      if (!response.start || !response.end || !Array.isArray(response.steps)) {
        throw new Error('Invalid response structure');
      }

      // Normalize all targetKeys
      if (response.steps) {
        response.steps = response.steps.map(step => ({
          ...step,
          targetKey: this.normalizeTargetKey(step.targetKey, step.category)
        }));
      }

      this.cache.set(cacheKey, response);
      return response;
    } catch (error) {
      console.error('Agent error:', error);
      return {
        start: 'Sorry, having technical issues.',
        steps: [],
        end: 'Please try again.',
      };
    }
  },

  // Call backend /generate endpoint
  async callBackend(prompt, threadId, retryCount = 0) {
    const response = await fetch(`${BACKEND_URL}/generate`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        prompt,
        thread_id: threadId,
      }),
    });

    if (!response.ok) {
      if (retryCount < 2 && [429, 502, 503, 504].includes(response.status)) {
        await new Promise(r => setTimeout(r, 500 * (retryCount + 1)));
        return this.callBackend(prompt, threadId, retryCount + 1);
      }
      throw new Error(`API error: ${response.status}`);
    }

    return await response.json();
  },

  // Cache key
  getCacheKey(input, threadId) {
    const normalized = input.toLowerCase().replace(/[^a-z0-9\s]/g, '').trim();
    return `${normalized}_${threadId}`;
  },
};
