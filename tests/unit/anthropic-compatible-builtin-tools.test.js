/**
 * Anthropic-compatible nodes drop Anthropic built-in tools (web_search_*,
 * web_fetch_*, code_execution_*) unless the node opts in with
 * providerSpecificData.passBuiltinTools. A node fronting Claude (or a second
 * 9router that forwards to Claude) needs them kept with their `type`.
 */

import { describe, it, expect } from "vitest";
import { translateRequest } from "../../open-sse/translator/index.js";
import { FORMATS } from "../../open-sse/translator/formats.js";

const NODE = "anthropic-compatible-3f2a9c1e";
const WEB_SEARCH = { type: "web_search_20250305", name: "web_search", max_uses: 3 };
const FN_TOOL = { name: "lookup", description: "Look up", input_schema: { type: "object", properties: {} } };

function body() {
  return {
    model: "claude-sonnet-4-5",
    max_tokens: 1024,
    messages: [{ role: "user", content: "What happened today?" }],
    tools: [structuredClone(WEB_SEARCH), structuredClone(FN_TOOL)],
    tool_choice: { type: "auto" },
  };
}

function translate(provider, providerSpecificData) {
  const credentials = providerSpecificData ? { providerSpecificData } : {};
  return translateRequest(FORMATS.CLAUDE, FORMATS.CLAUDE, "claude-sonnet-4-5", body(), true, credentials, provider);
}

const strip = ({ cache_control, ...rest }) => rest;

describe("anthropic-compatible node — passBuiltinTools", () => {
  it("off (default): drops the built-in tool, keeps the function tool", () => {
    const out = translate(NODE, { baseUrl: "https://upstream.example/v1" });
    expect(out.tools.map(strip)).toEqual([FN_TOOL]);
  });

  it("on: keeps the built-in tool unchanged, with its type and fields", () => {
    const out = translate(NODE, { baseUrl: "https://upstream.example/v1", passBuiltinTools: true });
    expect(out.tools.map(strip)).toEqual([WEB_SEARCH, FN_TOOL]);
    expect(out.tool_choice).toEqual({ type: "auto" });
  });

  it("on, built-in only: keeps tools and tool_choice", () => {
    const b = { ...body(), tools: [structuredClone(WEB_SEARCH)], tool_choice: { type: "tool", name: "web_search" } };
    const out = translateRequest(FORMATS.CLAUDE, FORMATS.CLAUDE, "claude-sonnet-4-5", b, true,
      { providerSpecificData: { passBuiltinTools: true } }, NODE);
    expect(out.tools.map(strip)).toEqual([WEB_SEARCH]);
    expect(out.tool_choice).toEqual({ type: "tool", name: "web_search" });
  });

  it("a registry provider ignores the flag", () => {
    const out = translate("glm", { passBuiltinTools: true });
    expect(out.tools.map(strip)).toEqual([FN_TOOL]);
  });
});
