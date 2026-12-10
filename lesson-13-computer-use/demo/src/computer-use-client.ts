/**
 * Computer Use Client
 *
 * Demonstrates how to configure and use Claude's computer use capabilities.
 * This shows the agent loop pattern for handling computer actions.
 *
 * IMPORTANT: Computer use requires a sandboxed environment (Docker/VM).
 * See: https://github.com/anthropics/anthropic-quickstarts/tree/main/computer-use-demo
 */

import Anthropic from "@anthropic-ai/sdk";
import type { ComputerToolset, BashTool, TextEditorTool, ComputerAction, ActionResult } from "./types.js";
import { executeAction, logAction, getActionLog } from "./action-handlers.js";

// -----------------------------------------------------------------------------
// Configuration
// -----------------------------------------------------------------------------

// The display size is used for screenshots only; the toolset itself takes no size.
const DISPLAY_WIDTH = parseInt(process.env.DISPLAY_WIDTH || "1024");
const DISPLAY_HEIGHT = parseInt(process.env.DISPLAY_HEIGHT || "768");
const MAX_ITERATIONS = 20;
const MODEL = process.env.ANTHROPIC_MODEL || "claude-sonnet-5-5";

/** Exact text the API expects for actions skipped after an earlier failure. */
const NOT_EXECUTED = "Not executed: an earlier computer action in this turn failed.";

/** A tool_use block from the computer toolset carries a toolset_name. */
type ToolsetToolUse = Anthropic.ToolUseBlock & { toolset_name?: string };

// -----------------------------------------------------------------------------
// Tool Definitions for Computer Use
// -----------------------------------------------------------------------------

/**
 * Creates the computer use toolset configuration.
 * The "computer_toolset_20260801" toolset enables pixel-based GUI interaction.
 * Each action (screenshot, left_click, type, ...) is its own member tool.
 * Members the mock handlers don't implement are turned off.
 */
export function createComputerTool(): ComputerToolset {
  return {
    type: "computer_toolset_20260801",
    configs: {
      zoom: { enabled: false },
      triple_click: { enabled: false },
      left_mouse_down: { enabled: false },
      left_mouse_up: { enabled: false },
      cursor_position: { enabled: false },
      hold_key: { enabled: false },
    },
  };
}

/**
 * Creates the bash tool for command execution.
 * Useful for file operations and system commands.
 */
export function createBashTool(): BashTool {
  return {
    type: "bash_20250124",
    name: "bash",
  };
}

/**
 * Creates the text editor tool for file editing.
 * Alternative to bash for precise file modifications.
 */
export function createTextEditorTool(): TextEditorTool {
  return {
    type: "text_editor_20250728",
    name: "str_replace_based_edit_tool",
  };
}

// -----------------------------------------------------------------------------
// Agent Loop Implementation
// -----------------------------------------------------------------------------

export interface ComputerUseResult {
  success: boolean;
  finalResponse: string;
  actionCount: number;
  actionLog: Array<{ timestamp: Date; action: ComputerAction; result: ActionResult }>;
}

/**
 * Runs the computer use agent loop.
 *
 * The loop:
 * 1. Sends the task to Claude with computer use tools
 * 2. Claude responds with either text or tool calls
 * 3. For tool calls, execute the action and return results
 * 4. Continue until Claude responds with end_turn or max iterations
 *
 * @param client - Anthropic client instance
 * @param task - The task description for the agent
 * @returns Result containing the final response and action log
 */
export async function runComputerUseAgent(
  client: Anthropic,
  task: string
): Promise<ComputerUseResult> {
  console.log("\n" + "=".repeat(60));
  console.log("Starting Computer Use Agent");
  console.log("=".repeat(60));
  console.log(`Task: ${task}`);
  console.log(`Display: ${DISPLAY_WIDTH}x${DISPLAY_HEIGHT}`);
  console.log("=".repeat(60) + "\n");

  // Define available tools
  const tools = [createComputerTool(), createBashTool(), createTextEditorTool()];

  // Initialize conversation with the task
  const messages: Anthropic.MessageParam[] = [
    {
      role: "user",
      content: task,
    },
  ];

  let actionCount = 0;
  let finalResponse = "";

  // Agent loop
  for (let iteration = 0; iteration < MAX_ITERATIONS; iteration++) {
    console.log(`\n--- Iteration ${iteration + 1} ---`);

    // Call Claude with computer use enabled.
    // The computer toolset needs no beta header.
    const response = await client.messages.create({
      model: MODEL,
      max_tokens: 4096,
      tools: tools as unknown as Anthropic.ToolUnion[],
      messages,
    });

    console.log(`Stop reason: ${response.stop_reason}`);

    // Process response content. One turn can hold several actions (a batch).
    const toolResults: Anthropic.MessageParam["content"] = [];
    let batchFailed = false;

    for (const block of response.content) {
      if (block.type === "text") {
        console.log(`\nClaude: ${block.text}`);
        finalResponse = block.text;
      } else if (block.type === "tool_use") {
        console.log(`\nTool call: ${block.name}`);

        // Handle different tool types. Computer actions carry toolset_name.
        if ((block as ToolsetToolUse).toolset_name === "computer") {
          // After a failed action, answer the rest of the batch without running them.
          if (batchFailed) {
            toolResults.push({
              type: "tool_result",
              tool_use_id: block.id,
              toolset_name: "computer",
              is_error: true,
              content: NOT_EXECUTED,
            } as Anthropic.ToolResultBlockParam);
            continue;
          }

          // The member name is the action; the input holds its parameters.
          const action = { action: block.name, ...(block.input as object) } as ComputerAction;
          const result = await executeAction(action);
          actionCount++;
          if (!result.success) batchFailed = true;

          // Format tool result. Every member result must carry toolset_name.
          if (result.screenshot) {
            // Return screenshot as image content
            toolResults.push({
              type: "tool_result",
              tool_use_id: block.id,
              toolset_name: "computer",
              content: [
                {
                  type: "image",
                  source: {
                    type: "base64",
                    media_type: "image/png",
                    data: result.screenshot,
                  },
                },
              ],
            } as Anthropic.ToolResultBlockParam);
          } else {
            toolResults.push({
              type: "tool_result",
              tool_use_id: block.id,
              toolset_name: "computer",
              content: result.output || result.error || "Action completed",
              is_error: !result.success,
            } as Anthropic.ToolResultBlockParam);
          }
        } else if (block.name === "bash") {
          // Mock bash execution (in production, execute in sandbox)
          console.log(`  Bash command: ${JSON.stringify(block.input)}`);
          toolResults.push({
            type: "tool_result",
            tool_use_id: block.id,
            content: "[Mock] Bash command executed successfully",
          } as Anthropic.ToolResultBlockParam);
        } else if (block.name === "str_replace_based_edit_tool") {
          // Mock text editor (in production, execute in sandbox)
          console.log(`  Text editor: ${JSON.stringify(block.input)}`);
          toolResults.push({
            type: "tool_result",
            tool_use_id: block.id,
            content: "[Mock] File edited successfully",
          } as Anthropic.ToolResultBlockParam);
        }
      }
    }

    // If no tool calls, we're done
    if (toolResults.length === 0 || response.stop_reason === "end_turn") {
      console.log("\nAgent completed task");
      break;
    }

    // Add assistant response and tool results to conversation
    messages.push({
      role: "assistant",
      content: response.content,
    });

    messages.push({
      role: "user",
      content: toolResults,
    });
  }

  return {
    success: true,
    finalResponse,
    actionCount,
    actionLog: getActionLog(),
  };
}

// -----------------------------------------------------------------------------
// Safety Utilities
// -----------------------------------------------------------------------------

/**
 * Validates that the environment is properly sandboxed.
 * In production, this would check for Docker/VM environment.
 */
export function validateSandbox(): { valid: boolean; warnings: string[] } {
  const warnings: string[] = [];

  // Check for common sandbox indicators
  const isDocker = process.env.DOCKER_CONTAINER === "true";
  const isVM = process.env.VM_ENVIRONMENT === "true";
  const isMock = process.env.MOCK_MODE === "true";

  if (!isDocker && !isVM && !isMock) {
    warnings.push(
      "WARNING: Not running in a detected sandbox environment. " +
        "Computer use should only be run in Docker or a VM for safety."
    );
  }

  // Check display configuration
  if (!process.env.DISPLAY_WIDTH || !process.env.DISPLAY_HEIGHT) {
    warnings.push("Display dimensions not configured. Using defaults.");
  }

  return {
    valid: isDocker || isVM || isMock,
    warnings,
  };
}

/**
 * Creates a system prompt with safety guidelines.
 */
export function createSafetySystemPrompt(): string {
  return `You are a computer use agent operating in a sandboxed environment.

SAFETY GUIDELINES:
1. Only interact with applications and websites relevant to the task
2. Never enter credentials or sensitive information
3. Do not make purchases or financial transactions
4. Do not access personal accounts or private data
5. Stop and report if you encounter unexpected security prompts
6. Verify URLs before interacting with web content

BEST PRACTICES:
1. Take screenshots frequently to verify state
2. Move mouse to target before clicking
3. Wait for page loads and animations
4. Use keyboard shortcuts when more reliable
5. Break complex tasks into simple steps

Report any issues or unexpected behavior immediately.`;
}
