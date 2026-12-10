/**
 * Form Automation Agent
 *
 * Uses Claude's computer use capabilities to fill out a web form.
 * Demonstrates the agent loop pattern for GUI automation.
 */

import Anthropic from "@anthropic-ai/sdk";
import type {
  ComputerToolset,
  ComputerAction,
  FormData,
  FormAutomationResult,
  SafetyConfig,
} from "./types.js";
import { executeAction, getActionLog, clearActionLog } from "./action-handlers.js";

// -----------------------------------------------------------------------------
// Configuration
// -----------------------------------------------------------------------------

const MODEL = process.env.ANTHROPIC_MODEL || "claude-sonnet-5-5";

/** Exact text the API expects for actions skipped after an earlier failure. */
const NOT_EXECUTED = "Not executed: an earlier computer action in this turn failed.";

/** A tool_use block from the computer toolset carries a toolset_name. */
type ToolsetToolUse = Anthropic.ToolUseBlock & { toolset_name?: string };

// -----------------------------------------------------------------------------
// Tool Creation
// -----------------------------------------------------------------------------

/**
 * Creates the computer use toolset configuration.
 * Members this exercise's mock handlers don't implement are turned off.
 */
export function createComputerTool(): ComputerToolset {
  return {
    type: "computer_toolset_20260801",
    configs: {
      zoom: { enabled: false },
      middle_click: { enabled: false },
      triple_click: { enabled: false },
      left_click_drag: { enabled: false },
      left_mouse_down: { enabled: false },
      left_mouse_up: { enabled: false },
      cursor_position: { enabled: false },
      hold_key: { enabled: false },
    },
  };
}

// -----------------------------------------------------------------------------
// System Prompt
// -----------------------------------------------------------------------------

/**
 * Creates a task-specific system prompt for form automation.
 */
function createFormAutomationPrompt(formData: FormData): string {
  return `You are a form automation agent. Your task is to fill out a web form with the following data:

FORM DATA:
- First Name: ${formData.firstName}
- Last Name: ${formData.lastName}
- Email: ${formData.email}
- Department: ${formData.department}
- Message: ${formData.message}

INSTRUCTIONS:
1. First, take a screenshot to see the form
2. Identify each form field by its label
3. Click on each field and type the corresponding data
4. For the department dropdown, click to open it and select the correct option
5. After filling all fields, click the Submit button
6. Take a final screenshot to confirm submission

BEST PRACTICES:
- Take screenshots after each major step to verify state
- Click on a field before typing into it
- Use Tab key to move between fields if needed
- Wait briefly after clicking dropdowns for them to open

SAFETY:
- Only interact with the form on the current page
- Do not navigate to other pages
- Stop if you encounter any security warnings`;
}

// -----------------------------------------------------------------------------
// Form Automation Agent
// -----------------------------------------------------------------------------

/**
 * Runs the form automation agent.
 *
 * @param client - Anthropic client instance
 * @param formData - Data to fill into the form
 * @param safetyConfig - Safety configuration
 * @returns Automation result with action log
 */
export async function runFormAutomationAgent(
  client: Anthropic,
  formData: FormData,
  safetyConfig: SafetyConfig
): Promise<FormAutomationResult> {
  console.log("\n" + "=".repeat(50));
  console.log("Form Automation Agent");
  console.log("=".repeat(50));

  clearActionLog();

  const tools = [createComputerTool()];
  const systemPrompt = createFormAutomationPrompt(formData);

  const messages: Anthropic.MessageParam[] = [
    {
      role: "user",
      content: `Please fill out the web form with the provided data. Start by taking a screenshot.`,
    },
  ];

  let actionsExecuted = 0;
  let formSubmitted = false;

  // Agent loop
  for (let iteration = 0; iteration < safetyConfig.maxActions; iteration++) {
    console.log(`\n--- Iteration ${iteration + 1} ---`);

    // Check action limit
    if (actionsExecuted >= safetyConfig.maxActions) {
      console.log("Action limit reached");
      break;
    }

    // Call Claude with the computer toolset. The toolset needs no beta header.
    const response = await client.messages.create({
      model: MODEL,
      max_tokens: 4096,
      system: systemPrompt,
      tools: tools as unknown as Anthropic.ToolUnion[],
      messages,
    });

    console.log(`Stop reason: ${response.stop_reason}`);

    // Process response. One turn can hold several actions (a batch).
    const toolResults: Anthropic.ToolResultBlockParam[] = [];
    let batchFailed = false;

    for (const block of response.content) {
      if (block.type === "text") {
        console.log(`Claude: ${block.text.substring(0, 100)}...`);

        // Check if form was submitted
        if (
          block.text.toLowerCase().includes("submitted") ||
          block.text.toLowerCase().includes("complete")
        ) {
          formSubmitted = true;
        }
      } else if (block.type === "tool_use" && (block as ToolsetToolUse).toolset_name === "computer") {
        // The member name is the action; the input holds its parameters.
        const action = { action: block.name, ...(block.input as object) } as ComputerAction;
        console.log(`Action: ${action.action}`);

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

        // Execute the action
        const result = await executeAction(action);
        actionsExecuted++;
        if (!result.success) batchFailed = true;

        // Format tool result. Every member result must carry toolset_name.
        if (result.screenshot) {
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
      }
    }

    // Check if done
    if (toolResults.length === 0 || response.stop_reason === "end_turn") {
      console.log("Agent completed");
      break;
    }

    // Add to conversation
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
    actionsExecuted,
    formSubmitted,
    actionLog: getActionLog(),
  };
}
