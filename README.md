# ScrapingRabbit MCP server

Give your AI agent web data: YouTube transcripts and comments, TikTok, Instagram, X, Amazon, Walmart, Google, App Store and SEO data, through the [ScrapingRabbit API](https://scrapingrabbit.com/docs). One tool per API endpoint, so an agent can pick the right one.

- **31 tools**, generated from the API's own [OpenAPI file](https://scrapingrabbit.com/openapi.json), so they match the live API.
- **Pay for results only.** A call is charged credits only when it returns data. Failed calls are free.
- **Read-only.** Every tool only reads public data.
- **Free to start.** A new account gets 100 credits and a first API key, no card needed.

<a href="https://glama.ai/mcp/servers/pushkarsingh32/scrapingrabbit-mcp"><img width="380" height="200" src="https://glama.ai/mcp/servers/pushkarsingh32/scrapingrabbit-mcp/badges/card.svg" alt="scrapingrabbit-mcp MCP server on Glama" /></a>

## Get a key

Sign in at [scrapingrabbit.com/login](https://scrapingrabbit.com/login). Your first key is created for you and shown once on the dashboard. Keys start with `sr_live_`.

## Install

Node 18 or newer. The server reads your key from the `SCRAPINGRABBIT_API_KEY` environment variable and never logs it.

> **Not on npm yet?** Until the `scrapingrabbit-mcp` package is published, use the GitHub address in every command below: replace `scrapingrabbit-mcp` with `github:pushkarsingh32/scrapingrabbit-mcp` (for example `npx -y github:pushkarsingh32/scrapingrabbit-mcp`). It builds on install and takes a few seconds the first time.

### Claude Code

```bash
claude mcp add scrapingrabbit --env SCRAPINGRABBIT_API_KEY=sr_live_your_key -- npx -y scrapingrabbit-mcp
```

### Claude Desktop, Cursor, Windsurf and other clients

Add this to the client's MCP config (for Claude Desktop, `claude_desktop_config.json`):

```json
{
  "mcpServers": {
    "scrapingrabbit": {
      "command": "npx",
      "args": ["-y", "scrapingrabbit-mcp"],
      "env": { "SCRAPINGRABBIT_API_KEY": "sr_live_your_key" }
    }
  }
}
```

## Tools

| Area | Examples |
| --- | --- |
| YouTube | `youtube_transcript`, `youtube_comment_extractor`, `youtube_tag_extractor`, `youtube_channel_viewer` |
| TikTok | `tiktok_transcript`, `tiktok_profile_viewer`, `tiktok_engagement_rate_calculator` |
| Instagram, Snapchat, X | `instagram_profile_viewer`, `snapchat_profile_viewer`, `x_video_transcript` |
| Shopping | `amazon_product_search`, `walmart_keyword_tool`, `amazon_best_sellers_viewer` |
| Google and apps | `google_autocomplete`, `google_news_search`, `app_store_search` |
| SEO and checks | `domain_age_checker`, `website_traffic_checker`, `email_verifier` |
| Account | `account_credits` (free: shows your credit balance) |

Each tool's description says what it returns and what it costs in credits. The full list is in [`src/endpoints.generated.ts`](src/endpoints.generated.ts).

## Good to know

- Answers longer than 60,000 characters are cut, with a note, so one call cannot fill the agent's context.
- Rate limits depend on your plan (10 requests a minute on the free plan). A `RATE_LIMITED` answer says how long to wait.
- Some videos have no captions. That comes back as a normal error, not a crash, and is not charged.

## Develop

```bash
npm install
npm run generate   # refresh src/endpoints.generated.ts from the live OpenAPI file
npm run build
npm test           # end-to-end: runs the server over stdio against a fake API
```

## License

MIT
