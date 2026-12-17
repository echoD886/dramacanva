import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { tools, callTool } from './tools.js';

const server = new McpServer({ name: 'dramacanva-director', version: '0.1.0' });
for (const [name, { description, schema }] of Object.entries(tools)) {
  server.registerTool(name, { description, inputSchema: schema }, async (input) => {
    const result = await callTool(name, input);
    const content = Buffer.isBuffer(result)
      ? { type: 'image', mimeType: 'image/png', data: result.toString('base64') }
      : { type: 'text', text: JSON.stringify(result) };
    return { content: [content] };
  });
}
await server.connect(new StdioServerTransport());
