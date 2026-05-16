#!/usr/bin/env node
/**
 * bcrypt MCP server. Two tools: `hash` and `verify`.
 *
 * Backed by `bcryptjs` — pure-JS, no native build step required. Default
 * cost (work factor) is 10 which takes ~50ms on a modern laptop. Bump
 * higher for stronger hashes at the cost of CPU time.
 */

import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from '@modelcontextprotocol/sdk/types.js';
import bcrypt from 'bcryptjs';

const VERSION = '0.1.0';

export async function hash(password: string, cost: number = 10): Promise<string> {
  if (cost < 4 || cost > 15) throw new Error('cost must be in [4, 15]');
  return await bcrypt.hash(password, cost);
}

export async function verify(password: string, hashed: string): Promise<boolean> {
  return await bcrypt.compare(password, hashed);
}

const server = new Server({ name: 'bcrypt', version: VERSION }, { capabilities: { tools: {} } });

const TOOLS = [
  {
    name: 'hash',
    description: 'Hash a password with bcrypt. cost: 4-15 (default 10).',
    inputSchema: {
      type: 'object',
      properties: {
        password: { type: 'string' },
        cost: { type: 'integer', default: 10, minimum: 4, maximum: 15 },
      },
      required: ['password'],
    },
  },
  {
    name: 'verify',
    description: 'Verify a plaintext password against a bcrypt hash. Returns { match: bool }.',
    inputSchema: {
      type: 'object',
      properties: { password: { type: 'string' }, hash: { type: 'string' } },
      required: ['password', 'hash'],
    },
  },
] as const;

server.setRequestHandler(ListToolsRequestSchema, async () => ({ tools: TOOLS }));

server.setRequestHandler(CallToolRequestSchema, async (req) => {
  const { name, arguments: args } = req.params;
  try {
    if (name === 'hash') {
      const a = args as unknown as { password: string; cost?: number };
      return jsonResult({ hash: await hash(a.password, a.cost ?? 10) });
    }
    if (name === 'verify') {
      const a = args as unknown as { password: string; hash: string };
      return jsonResult({ match: await verify(a.password, a.hash) });
    }
    return errorResult('unknown tool: ' + name);
  } catch (err) {
    return errorResult('bcrypt tool failed: ' + (err as Error).message);
  }
});

function jsonResult(value: unknown) {
  return { content: [{ type: 'text', text: JSON.stringify(value, null, 2) }] };
}
function errorResult(message: string) {
  return { isError: true, content: [{ type: 'text', text: message }] };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  process.stderr.write(`bcrypt MCP server v${VERSION} ready on stdio\n`);
}
