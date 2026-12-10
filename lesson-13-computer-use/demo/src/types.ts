/**
 * Computer Use Types
 * Type definitions for computer use actions and responses
 */

// -----------------------------------------------------------------------------
// Computer Use Actions
// -----------------------------------------------------------------------------

/**
 * One computer action. With the computer toolset, Claude calls each action as
 * its own member tool: the tool_use block's `name` is the action and its
 * `input` holds that action's parameters. We store both together here.
 */
export type ComputerAction =
  | { action: "screenshot" }
  | { action: "left_click"; coordinate?: [number, number] }
  | { action: "right_click"; coordinate?: [number, number] }
  | { action: "double_click"; coordinate?: [number, number] }
  | { action: "middle_click"; coordinate?: [number, number] }
  | { action: "mouse_move"; coordinate: [number, number] }
  | { action: "left_click_drag"; start_coordinate: [number, number]; coordinate: [number, number] }
  | { action: "type"; text: string }
  | { action: "key"; text: string }
  | { action: "scroll"; coordinate?: [number, number]; scroll_direction: "up" | "down" | "left" | "right"; scroll_amount: number }
  | { action: "wait"; duration: number };

// -----------------------------------------------------------------------------
// Tool Definitions
// -----------------------------------------------------------------------------

/** Member tools in the computer toolset that this demo doesn't implement. */
export type DisabledMember =
  | "zoom"
  | "triple_click"
  | "left_mouse_down"
  | "left_mouse_up"
  | "cursor_position"
  | "hold_key";

/**
 * The computer use toolset. It takes no name and no display size: Claude reads
 * coordinates from the screenshots you return.
 */
export interface ComputerToolset {
  type: "computer_toolset_20260801";
  configs?: Partial<Record<DisabledMember, { enabled: boolean }>>;
}

export interface BashTool {
  type: "bash_20250124";
  name: "bash";
}

export interface TextEditorTool {
  type: "text_editor_20250728";
  name: "str_replace_based_edit_tool";
}

export type ComputerUseTools = ComputerToolset | BashTool | TextEditorTool;

// -----------------------------------------------------------------------------
// Action Result
// -----------------------------------------------------------------------------

export interface ActionResult {
  success: boolean;
  output?: string;
  screenshot?: string; // Base64 encoded image
  error?: string;
}

// -----------------------------------------------------------------------------
// Agent Loop Types
// -----------------------------------------------------------------------------

export interface AgentMessage {
  role: "user" | "assistant";
  content: unknown;
}

export interface ToolUseBlock {
  type: "tool_use";
  id: string;
  name: string; // the member name, e.g. "left_click"
  toolset_name?: "computer"; // set on computer toolset calls only
  input: Record<string, unknown>; // that member's parameters, no "action" field
}

export interface ToolResultBlock {
  type: "tool_result";
  tool_use_id: string;
  toolset_name?: "computer"; // required on results for computer toolset calls
  content: string | Array<{ type: "image"; source: { type: "base64"; media_type: string; data: string } }>;
  is_error?: boolean;
}

// -----------------------------------------------------------------------------
// Safety Configuration
// -----------------------------------------------------------------------------

export interface SafetyConfig {
  // Sandboxing
  useVirtualMachine: boolean;
  useDocker: boolean;

  // Access restrictions
  allowedDomains?: string[];
  blockedDomains?: string[];

  // Action limits
  maxActionsPerSession: number;
  requireConfirmationFor: ("login" | "payment" | "delete" | "submit")[];

  // Logging
  logAllActions: boolean;
  screenshotOnError: boolean;
}

export const DEFAULT_SAFETY_CONFIG: SafetyConfig = {
  useVirtualMachine: true,
  useDocker: true,
  maxActionsPerSession: 100,
  requireConfirmationFor: ["login", "payment", "delete", "submit"],
  logAllActions: true,
  screenshotOnError: true,
};
