import { useNumberSetting } from "./useSetting";

export const DAILY_GOAL_KEY = "nourish:daily-goal:v1";
export const DEFAULT_GOAL = 2000;

export function useDailyGoal() {
  return useNumberSetting(DAILY_GOAL_KEY, DEFAULT_GOAL, 500, 6000);
}
