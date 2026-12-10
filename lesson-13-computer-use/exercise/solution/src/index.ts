/**
 * Lesson 13 Exercise Solution: Form Automation Agent
 *
 * This exercise demonstrates using Claude's computer use capabilities
 * to automate filling out a web form.
 *
 * Learning Objectives:
 * 1. Configure the computer use tool
 * 2. Implement the agent loop for GUI actions
 * 3. Handle screenshots and action results
 * 4. Apply safety configurations
 */

import "dotenv/config";
import Anthropic from "@anthropic-ai/sdk";
import { runFormAutomationAgent, createComputerTool } from "./form-agent.js";
import type { FormData } from "./types.js";
import { DEFAULT_SAFETY_CONFIG } from "./types.js";

// -----------------------------------------------------------------------------
// Sample Form Data
// -----------------------------------------------------------------------------

const sampleFormData: FormData = {
  firstName: "Jane",
  lastName: "Developer",
  email: "jane.developer@example.com",
  department: "engineering",
  message: "Testing the form automation with computer use capabilities.",
};

// -----------------------------------------------------------------------------
// Main
// -----------------------------------------------------------------------------

async function main() {
  console.log("╔════════════════════════════════════════════════════════════╗");
  console.log("║    Lesson 13 Exercise: Form Automation with Computer Use   ║");
  console.log("╠════════════════════════════════════════════════════════════╣");
  console.log("║  This exercise automates filling out a web form using      ║");
  console.log("║  Claude's computer use capabilities.                       ║");
  console.log("╚════════════════════════════════════════════════════════════╝\n");

  // Show configuration
  console.log("CONFIGURATION");
  console.log("-".repeat(50));

  const computerTool = createComputerTool();
  console.log("Computer Use Tool:");
  console.log(`  Type: ${computerTool.type}`);
  console.log();

  console.log("Form Data:");
  console.log(`  Name: ${sampleFormData.firstName} ${sampleFormData.lastName}`);
  console.log(`  Email: ${sampleFormData.email}`);
  console.log(`  Department: ${sampleFormData.department}`);
  console.log(`  Message: ${sampleFormData.message.substring(0, 40)}...`);
  console.log();

  console.log("Safety Configuration:");
  console.log(`  Max Actions: ${DEFAULT_SAFETY_CONFIG.maxActions}`);
  console.log(`  Allowed Domains: ${DEFAULT_SAFETY_CONFIG.allowedDomains.join(", ")}`);
  console.log(`  Require Confirmation: ${DEFAULT_SAFETY_CONFIG.requireConfirmationForSubmit}`);
  console.log(`  Log All Actions: ${DEFAULT_SAFETY_CONFIG.logAllActions}`);
  console.log();

  // Check for API key
  if (!process.env.ANTHROPIC_API_KEY) {
    console.log("⚠️  ANTHROPIC_API_KEY not set. Running in demo mode.\n");
    showDemoMode();
    return;
  }

  // Run the agent
  console.log("RUNNING FORM AUTOMATION AGENT");
  console.log("-".repeat(50));

  const client = new Anthropic();

  try {
    const result = await runFormAutomationAgent(client, sampleFormData, DEFAULT_SAFETY_CONFIG);

    console.log("\n" + "=".repeat(50));
    console.log("RESULT");
    console.log("=".repeat(50));
    console.log(`Success: ${result.success}`);
    console.log(`Actions Executed: ${result.actionsExecuted}`);
    console.log(`Form Submitted: ${result.formSubmitted}`);

    if (result.actionLog.length > 0) {
      console.log("\nAction Log:");
      for (const entry of result.actionLog) {
        const time = entry.timestamp.toISOString().split("T")[1].split(".")[0];
        console.log(`  ${time} - ${entry.action.action}`);
      }
    }
  } catch (error) {
    console.error("Error:", error);
  }
}

// -----------------------------------------------------------------------------
// Demo Mode (no API key)
// -----------------------------------------------------------------------------

function showDemoMode() {
  console.log("DEMO: Simulated Form Automation\n");

  const simulatedActions = [
    { action: "screenshot", note: "View initial form state" },
    { action: "left_click", coordinate: [200, 150], note: "Click first name field" },
    { action: "type", text: "Jane", note: "Enter first name" },
    { action: "key", text: "Tab", note: "Move to next field" },
    { action: "type", text: "Developer", note: "Enter last name" },
    { action: "key", text: "Tab", note: "Move to email field" },
    { action: "type", text: "jane.developer@example.com", note: "Enter email" },
    { action: "left_click", coordinate: [200, 350], note: "Click department dropdown" },
    { action: "wait", duration: 0.5, note: "Wait for dropdown to open" },
    { action: "left_click", coordinate: [200, 400], note: "Select 'engineering'" },
    { action: "left_click", coordinate: [200, 450], note: "Click message textarea" },
    { action: "type", text: "Testing...", note: "Enter message" },
    { action: "screenshot", note: "Verify filled form" },
    { action: "left_click", coordinate: [200, 550], note: "Click Submit button" },
    { action: "screenshot", note: "Confirm submission" },
  ];

  console.log("Simulated Action Sequence:");
  for (let i = 0; i < simulatedActions.length; i++) {
    const action = simulatedActions[i];
    const actionStr = `${action.action}${
      "coordinate" in action ? ` (${(action as any).coordinate.join(", ")})` : ""
    }${("text" in action && action.action === "type") ? `: "${(action as any).text}"` : ""}`;
    console.log(`  ${i + 1}. [${actionStr}] - ${action.note}`);
  }

  console.log("\n" + "=".repeat(50));
  console.log("KEY TAKEAWAYS");
  console.log("=".repeat(50));

  console.log(`
1. TOOL CONFIGURATION
   - Use the "computer_toolset_20260801" toolset (no beta header)
   - No display size: Claude reads coordinates from your screenshots
   - Turn off members you don't implement with configs

2. AGENT LOOP PATTERN
   - Send task with screenshot request
   - Each tool_use block's name is the action (left_click, type, ...)
   - Return screenshots as image content
   - Add toolset_name: "computer" to every tool result
   - Continue until end_turn or limit reached

3. ACTION TYPES
   - screenshot: Capture current state
   - left_click: Click at coordinates
   - type: Enter text
   - key: Press keys (Tab, Enter, etc.)
   - wait: Pause for animations

4. SAFETY MEASURES
   - Limit max actions per session
   - Restrict to allowed domains
   - Log all actions for auditing
   - Run in sandboxed environment
`);
}

// -----------------------------------------------------------------------------
// Run
// -----------------------------------------------------------------------------

main().catch(console.error);
