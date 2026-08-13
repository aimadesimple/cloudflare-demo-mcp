/**
 * Welcome to Cloudflare Workers! This is your first worker.
 *
 * - Run `npm run dev` in your terminal to start a development server
 * - Open a browser tab at http://localhost:8787/ to see your worker in action
 * - Run `npm run deploy` to publish your worker
 *
 * Bind resources to your worker in `wrangler.jsonc`. After adding bindings, a type definition for the
 * `Env` object can be regenerated with `npm run cf-typegen`.
 *
 * Learn more at https://developers.cloudflare.com/workers/
 */

// export default {
// 	async fetch(request, env, ctx): Promise<Response> {
// 		return new Response("Hello World!");
// 	},
// } satisfies ExportedHandler<Env>;

import { McpServer } from "@modelcontextprotocol/server";
import { createMcpHandler } from "agents/mcp/server";
import { z } from "zod";

function createServer() {
    const server = new McpServer({
		name: "cloudflare-mcp-demo",
		version: "1.0.0",
    });

    server.registerTool(
        "echo",
        {
            description: "Echo back the text provided by the user.",
            inputSchema: {
                text: z.string().describe("The text to echo back.")
            },
        },
        async ({text}) => ({
            content: [
                {
                    type: "text",
                    text,
                },
            ],
        }),
    );

	server.registerTool(
            "get_current_time",
            {
                    description:
                            "Get the current date and time for an IANA timezone. Defaults to UTC.",
                    inputSchema: {
                            timezone: z
                                    .string()
                                    .optional()
                                    .describe(
                                            "An IANA timezone such as Asia/Kolkata, Europe/London, or America/New_York.",
                                    ),
                    },
            },
            async ({ timezone }) => {
                    const timeZone = timezone ?? "UTC";

                    try {
                            const now = new Date();
                            const formattedTime = new Intl.DateTimeFormat("en-US", {
                                    dateStyle: "full",
                                    timeStyle: "long",
                                    timeZone,
                            }).format(now);

                            return {
                                    content: [
                                            {
                                                    type: "text",
                                                    text: `Current time in ${timeZone}: ${formattedTime}\nUTC ISO time: ${now.toISOString()}`,
                                            },
                                    ],
                            };
                    } catch {
                            return {
                                    content: [
                                            {
                                                    type: "text",
                                                    text: `"${timeZone}" is not a valid IANA timezone. Try values such as "Asia/Kolkata" or "America/New_York".`,
                                            },
                                    ],
                                    isError: true,
                            };
                    }
            },
    );

    return server;
}
export default {
    fetch(request, env, ctx) {
        return createMcpHandler(createServer)(request, env, ctx);
    },
} satisfies ExportedHandler<Env>;