const KEY = "heytick_plan_interest";

export function rememberPlanInterest(plan: "pro" | "squad") {
  try {
    window.localStorage.setItem(KEY, plan);
  } catch {
    /* private mode */
  }
}
