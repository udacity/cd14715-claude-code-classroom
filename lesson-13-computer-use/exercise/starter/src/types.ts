/**
 * Types for Form Automation Exercise
 *
 * Defines the computer use actions and form data structures.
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
  | { action: "mouse_move"; coordinate: [number, number] }
  | { action: "type"; text: string }
  | { action: "key"; text: string }
  | { action: "scroll"; coordinate?: [number, number]; scroll_direction: "up" | "down" | "left" | "right"; scroll_amount: number }
  | { action: "wait"; duration: number };

// -----------------------------------------------------------------------------
// Tool Definitions
// -----------------------------------------------------------------------------

/** Member tools in the computer toolset that this exercise doesn't implement. */
export type DisabledMember =
  | "zoom"
  | "middle_click"
  | "triple_click"
  | "left_click_drag"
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
// Form Data (for the exercise scenario)
// -----------------------------------------------------------------------------

export interface FormData {
  firstName: string;
  lastName: string;
  email: string;
  department: "engineering" | "marketing" | "sales" | "support";
  message: string;
}

// -----------------------------------------------------------------------------
// Form Automation Result
// -----------------------------------------------------------------------------

export interface FormAutomationResult {
  success: boolean;
  actionsExecuted: number;
  formSubmitted: boolean;
  error?: string;
  actionLog: Array<{
    timestamp: Date;
    action: ComputerAction;
    result: ActionResult;
  }>;
}

// -----------------------------------------------------------------------------
// Safety Configuration
// -----------------------------------------------------------------------------

export interface SafetyConfig {
  maxActions: number;
  allowedDomains: string[];
  requireConfirmationForSubmit: boolean;
  logAllActions: boolean;
}

export const DEFAULT_SAFETY_CONFIG: SafetyConfig = {
  maxActions: 50,
  allowedDomains: ["localhost", "example.com"],
  requireConfirmationForSubmit: true,
  logAllActions: true,
};
