/** The recognitions an employee can claim on a monthly self review (multi-select). Each one adds to the recognition
 *  bonus once. Keep in step with RECOGNITION_TYPES in the backend (app/schemas/monthly_submission.py). */
export const RECOGNITION_TYPES = [
  { type: "SPOT_AWARD", label: "Spot Award", hint: "Recognised on the spot for a specific contribution" },
  { type: "MVP", label: "MVP", hint: "Most valuable player of a project or sprint" },
  { type: "SUPER_SQUAD", label: "Super Squad", hint: "Part of a team recognised for its work" },
  { type: "EMPLOYEE_OF_THE_YEAR", label: "Employee of the Year", hint: "The company's annual top honour" },
] as const;

export type RecognitionType = (typeof RECOGNITION_TYPES)[number]["type"];

export function recognitionLabel(type: string): string {
  return RECOGNITION_TYPES.find((r) => r.type === type)?.label ?? type;
}
