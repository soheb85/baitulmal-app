// The distribution day, as YYYY-MM-DD in UTC. In India it changes at 5:30 AM, so work
// that continues past midnight stays in the same day.
export const getQueueDate = () => new Date().toISOString().split("T")[0];

// A token from an earlier day that was never served no longer counts
export const hasLiveToken = (today?: { status?: string | null; queueDate?: string | null } | null) =>
  today?.status === "CHECKED_IN" && today.queueDate === getQueueDate();

// Today's queue as a database filter: waiting (CHECKED_IN) or served (COLLECTED)
export const todayFilter = (status: "CHECKED_IN" | "COLLECTED") => ({
  "todayStatus.status": status,
  "todayStatus.queueDate": getQueueDate(),
});
