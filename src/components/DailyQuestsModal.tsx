import React, { useEffect, useMemo, useState } from 'react';
import { Check, Clock, Minus } from 'lucide-react';
import {
  getDailyQuestsForDate,
  getDailyResetCountdown,
  getPastDaysActivitySummary,
  getPastDaysQuestHistory,
  LOGIN_STREAK_BONUS_LUMENS,
  LOGIN_STREAK_MILESTONE_DAYS,
} from '../game/dailyQuests';
import { useTranslation } from '../game/i18n';
import type { DailyQuestState } from '../game/types';

interface DailyQuestsModalProps {
  questState: DailyQuestState;
  lumenBalance: number;
  onOpenShop: () => void;
  onClose: () => void;
}

type QuestsTab = 'today' | 'history';

export const DailyQuestsModal: React.FC<DailyQuestsModalProps> = ({
  questState,
  lumenBalance,
  onOpenShop,
  onClose,
}) => {
  const { t, languageInfo } = useTranslation();
  const [activeTab, setActiveTab] = useState<QuestsTab>('today');
  const [selectedDateKey, setSelectedDateKey] = useState<string>(
    questState.dateKey,
  );
  const [hoveredActivityDate, setHoveredActivityDate] = useState<string | null>(
    null,
  );
  const [countdown, setCountdown] = useState(() => getDailyResetCountdown());

  useEffect(() => {
    const syncCountdown = () => {
      setCountdown(getDailyResetCountdown());
    };
    syncCountdown();
    const id = window.setInterval(syncCountdown, 1000);
    const onVisibility = () => {
      if (document.visibilityState === 'visible') {
        syncCountdown();
      }
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      window.clearInterval(id);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, []);

  useEffect(() => {
    setSelectedDateKey(questState.dateKey);
  }, [questState.dateKey]);

  const quests = getDailyQuestsForDate(questState.dateKey);
  const claimedSet = new Set(questState.claimedQuestIds ?? []);
  const completedCount = quests.filter((q) => claimedSet.has(q.id)).length;
  const totalRewardToday = quests.reduce(
    (sum, q) => (claimedSet.has(q.id) ? sum + q.rewardLumens : sum),
    0,
  );
  const maxRewardToday = quests.reduce((sum, q) => sum + q.rewardLumens, 0);

  const historyDays = useMemo(
    () => getPastDaysQuestHistory(questState, 7, questState.dateKey),
    [questState],
  );

  const selectedDay =
    historyDays.find((d) => d.dateKey === selectedDateKey) ??
    historyDays[historyDays.length - 1];

  const weeklyCompleted = historyDays.reduce(
    (sum, d) => sum + d.completedCount,
    0,
  );
  const weeklyPossible = historyDays.reduce((sum, d) => sum + d.totalCount, 0);
  const weeklyLumens = historyDays.reduce((sum, d) => sum + d.lumensEarned, 0);
  const activeDaysCount = historyDays.filter(
    (d) => d.completedCount > 0,
  ).length;

  const activity30Days = useMemo(
    () => getPastDaysActivitySummary(questState, 30, questState.dateKey),
    [questState],
  );
  const loginDays30 = activity30Days.filter((d) => d.loggedIn).length;
  const completedQuests30 = activity30Days.reduce(
    (sum, d) => sum + d.completedCount,
    0,
  );
  const possibleQuests30 = activity30Days.reduce(
    (sum, d) => sum + d.totalCount,
    0,
  );
  const hoveredPoint = hoveredActivityDate
    ? activity30Days.find((d) => d.dateKey === hoveredActivityDate) ?? null
    : null;
  const recentSevenSet = useMemo(
    () => new Set(historyDays.map((d) => d.dateKey)),
    [historyDays],
  );

  const loginStreak = Math.max(1, questState.loginStreak ?? 1);
  const rewardedToday =
    questState.lastStreakRewardDateKey === questState.dateKey &&
    loginStreak >= LOGIN_STREAK_MILESTONE_DAYS &&
    loginStreak % LOGIN_STREAK_MILESTONE_DAYS === 0;
  const cycleRemainder = loginStreak % LOGIN_STREAK_MILESTONE_DAYS;
  const cycleFilled =
    loginStreak > 0 && cycleRemainder === 0
      ? LOGIN_STREAK_MILESTONE_DAYS
      : cycleRemainder;
  const nextMilestone =
    rewardedToday
      ? loginStreak + LOGIN_STREAK_MILESTONE_DAYS
      : cycleRemainder === 0
        ? loginStreak
        : Math.ceil(loginStreak / LOGIN_STREAK_MILESTONE_DAYS) *
          LOGIN_STREAK_MILESTONE_DAYS;
  const daysRemainingForNext = rewardedToday
    ? LOGIN_STREAK_MILESTONE_DAYS
    : nextMilestone - loginStreak;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start sm:items-center justify-center bg-black/75 p-3 sm:p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="daily-quests-title"
    >
      <div className="w-full max-w-3xl rounded-2xl bg-[#0D1321]/95 border border-white/15 p-4 sm:p-6 shadow-2xl my-auto text-slate-100">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-amber-300/85 font-medium">
              {t.quests.dailyRefraction}
            </p>
            <h2
              id="daily-quests-title"
              className="font-display text-2xl font-semibold text-white mt-0.5"
            >
              {t.quests.dailyQuests}
            </h2>
          </div>

          <div className="flex items-center gap-4">
            <div className="text-right">
              <div className="text-[11px] text-slate-400">
                {t.quests.availableCurrency}
              </div>
              <div className="font-mono tabular-nums text-base font-semibold text-amber-300">
                {lumenBalance.toLocaleString(languageInfo.bcp47)} {t.common.lumens}
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg border border-white/15 text-xs font-medium text-slate-200 hover:text-white hover:bg-white/10 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {t.common.close}
            </button>
          </div>
        </div>

        {/* Login Streak & 5-Day Milestone Bar */}
        <div className="mt-4 py-3 border-y border-white/10 flex flex-wrap items-center justify-between gap-4">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="uppercase tracking-[0.14em] text-slate-400 font-medium">
                {t.quests.loginStreak}
              </span>
              <span aria-hidden="true" className="text-slate-500">
                ·
              </span>
              <span className="font-mono tabular-nums font-semibold text-white">
                {loginStreak} {loginStreak === 1 ? t.quests.day : t.quests.days}
              </span>
              {rewardedToday && (
                <>
                  <span aria-hidden="true" className="text-slate-500">
                    ·
                  </span>
                  <span className="font-mono tabular-nums font-semibold text-emerald-300">
                    +{LOGIN_STREAK_BONUS_LUMENS.toLocaleString(languageInfo.bcp47)}{' '}
                    {t.quests.milestoneAwardedToday}
                  </span>
                </>
              )}
            </div>
            <p className="text-[11px] text-slate-400 mt-1">
              {rewardedToday ? (
                <>
                  Day{' '}
                  <span className="font-mono tabular-nums text-emerald-300">
                    {loginStreak}
                  </span>{' '}
                  milestone reached. Log in{' '}
                  <span className="font-mono tabular-nums text-slate-200">
                    {daysRemainingForNext}
                  </span>{' '}
                  more consecutive days for Day{' '}
                  <span className="font-mono tabular-nums text-slate-200">
                    {nextMilestone}
                  </span>{' '}
                  bonus (+{LOGIN_STREAK_BONUS_LUMENS.toLocaleString()} Lumens).
                </>
              ) : (
                <>
                  Log in{' '}
                  <span className="font-mono tabular-nums text-amber-300 font-semibold">
                    {daysRemainingForNext}
                  </span>{' '}
                  more consecutive{' '}
                  {daysRemainingForNext === 1 ? 'day' : 'days'} to reach Day{' '}
                  <span className="font-mono tabular-nums text-slate-200">
                    {nextMilestone}
                  </span>{' '}
                  for{' '}
                  <span className="font-mono tabular-nums text-amber-300 font-semibold">
                    +{LOGIN_STREAK_BONUS_LUMENS.toLocaleString()} Lumens
                  </span>
                  .
                </>
              )}
            </p>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <div
              className="flex items-center gap-1.5"
              role="progressbar"
              aria-label="5-day login streak milestone progress"
              aria-valuemin={0}
              aria-valuemax={LOGIN_STREAK_MILESTONE_DAYS}
              aria-valuenow={cycleFilled}
            >
              {Array.from(
                { length: LOGIN_STREAK_MILESTONE_DAYS },
                (_, idx) => {
                  const step = idx + 1;
                  const active = step <= cycleFilled;
                  return (
                    <span
                      key={step}
                      title={`Day ${step} of ${LOGIN_STREAK_MILESTONE_DAYS}`}
                      className={`h-2 w-7 rounded-sm transition-colors ${
                        active
                          ? rewardedToday
                            ? 'bg-emerald-400'
                            : 'bg-amber-400'
                          : 'bg-white/10'
                      }`}
                    />
                  );
                },
              )}
            </div>
            <span
              className={`font-mono tabular-nums text-xs font-semibold ${
                rewardedToday ? 'text-emerald-300' : 'text-amber-300'
              }`}
            >
              {cycleFilled}/{LOGIN_STREAK_MILESTONE_DAYS}
            </span>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <div
            role="tablist"
            aria-label="Daily quests view"
            className="inline-flex items-center gap-1 p-1 rounded-xl bg-white/5 border border-white/10"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'today'}
              onClick={() => setActiveTab('today')}
              className={`px-4 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'today'
                  ? 'bg-amber-500 text-slate-950 font-semibold'
                  : 'text-slate-300 hover:text-white hover:bg-white/5'
              }`}
            >
              {t.quests.todaysQuests}
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'history'}
              onClick={() => setActiveTab('history')}
              className={`px-4 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'history'
                  ? 'bg-amber-500 text-slate-950 font-semibold'
                  : 'text-slate-300 hover:text-white hover:bg-white/5'
              }`}
            >
              {t.quests.history}
            </button>
          </div>

          {/* Visual Time Until Reset Countdown Timer */}
          {(() => {
            const ringRadius = 14;
            const ringCircumference = 2 * Math.PI * ringRadius;
            const ringDashOffset =
              ringCircumference * (1 - countdown.remainingFraction);
            const remainingPct = Math.max(
              0,
              Math.min(100, countdown.remainingFraction * 100),
            );
            const containerTone = countdown.isImminent
              ? 'border-rose-400/40 bg-rose-500/[0.07]'
              : countdown.isUrgent
                ? 'border-orange-400/35 bg-orange-500/[0.06]'
                : 'border-white/10 bg-white/[0.03]';
            const accentText = countdown.isImminent
              ? 'text-rose-300'
              : countdown.isUrgent
                ? 'text-orange-300'
                : 'text-amber-300';
            const ringStrokeClass = countdown.isImminent
              ? 'stroke-rose-400'
              : countdown.isUrgent
                ? 'stroke-orange-400'
                : 'stroke-amber-400';
            const barFillClass = countdown.isImminent
              ? 'bg-rose-400'
              : countdown.isUrgent
                ? 'bg-orange-400'
                : 'bg-amber-400';

            return (
              <div
                role="timer"
                aria-label={`Time until reset: ${countdown.hours} hours, ${countdown.minutes} minutes, ${countdown.seconds} seconds`}
                className={`rounded-xl border px-3 py-2 w-full sm:w-auto sm:min-w-[248px] transition-colors ${containerTone}`}
              >
                <div className="flex items-center gap-3">
                  <div className="relative w-9 h-9 shrink-0 flex items-center justify-center">
                    <svg
                      viewBox="0 0 36 36"
                      className="w-9 h-9 -rotate-90"
                      aria-hidden="true"
                    >
                      <circle
                        cx="18"
                        cy="18"
                        r={ringRadius}
                        fill="none"
                        strokeWidth="2.5"
                        className="stroke-white/10"
                      />
                      <circle
                        cx="18"
                        cy="18"
                        r={ringRadius}
                        fill="none"
                        strokeWidth="2.5"
                        strokeLinecap="round"
                        strokeDasharray={ringCircumference}
                        strokeDashoffset={ringDashOffset}
                        className={`transition-all duration-700 ${ringStrokeClass}`}
                      />
                    </svg>
                    <Clock
                      className={`w-3.5 h-3.5 absolute ${accentText} ${
                        countdown.isImminent ? 'animate-pulse' : ''
                      }`}
                      aria-hidden="true"
                    />
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-[10px] uppercase tracking-[0.15em] text-slate-400 font-medium whitespace-nowrap">
                        {t.quests.timeUntilReset}
                      </span>
                      <span className="font-mono tabular-nums text-[10px] text-slate-500">
                        {questState.dateKey}
                      </span>
                    </div>

                    <div className="mt-0.5 flex items-baseline justify-between gap-3">
                      <span
                        className={`font-mono tabular-nums text-sm font-semibold tracking-wider ${accentText}`}
                      >
                        {countdown.formattedClock}
                      </span>
                      <span className="text-[10px] text-slate-400 whitespace-nowrap">
                        {countdown.isImminent
                          ? t.quests.resettingSoon
                          : countdown.isUrgent
                            ? t.quests.finalHour
                            : t.quests.midnightLocal}
                      </span>
                    </div>

                    <div
                      className="mt-1.5 h-1 w-full rounded-full bg-black/45 overflow-hidden"
                      aria-hidden="true"
                    >
                      <div
                        className={`h-full rounded-full transition-all duration-700 ${barFillClass}`}
                        style={{ width: `${remainingPct.toFixed(2)}%` }}
                      />
                    </div>
                  </div>
                </div>
              </div>
            );
          })()}
        </div>

        {activeTab === 'today' ? (
          <>
            {/* Today's Summary */}
            <div className="mt-4 py-3 border-y border-white/10 flex flex-wrap items-center justify-between gap-3 text-xs">
              <div className="flex flex-wrap items-center gap-2 text-slate-300">
                <span className="font-mono tabular-nums text-white font-semibold">
                  {completedCount}/{quests.length} {t.quests.completed}
                </span>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums text-amber-300">
                  +{totalRewardToday.toLocaleString(languageInfo.bcp47)} /{' '}
                  {maxRewardToday.toLocaleString(languageInfo.bcp47)} {t.common.lumens}
                </span>
              </div>

              <span className="text-slate-400">
                Progress tracks across all 2D stages
              </span>
            </div>

            {/* 3 Daily Quests List */}
            <div className="mt-4 space-y-3">
              {quests.map((quest, index) => {
                const rawVal = questState.progressByQuestId?.[quest.id] ?? 0;
                const current = Math.min(quest.target, Math.max(0, rawVal));
                const completed =
                  claimedSet.has(quest.id) || current >= quest.target;
                const pct = Math.round((current / quest.target) * 100);

                return (
                  <div
                    key={quest.id}
                    className={`rounded-xl border p-4 transition-colors ${
                      completed
                        ? 'bg-emerald-500/10 border-emerald-400/45'
                        : 'bg-white/[0.03] border-white/10'
                    }`}
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2 text-[11px] uppercase tracking-[0.14em] text-slate-400">
                          <span className="font-mono tabular-nums text-amber-300/90">
                            Quest 0{index + 1}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span
                            className={
                              completed
                                ? 'text-emerald-300 font-semibold'
                                : 'text-slate-400'
                            }
                          >
                            {completed ? t.quests.completed : 'In Progress'}
                          </span>
                        </div>
                        <h3 className="text-sm font-semibold text-white mt-0.5">
                          {quest.title}
                        </h3>
                        <p className="text-xs text-slate-300 mt-1 leading-snug">
                          {quest.description}
                        </p>
                      </div>

                      <div className="text-right shrink-0">
                        <div
                          className={`font-mono tabular-nums text-sm font-semibold ${
                            completed ? 'text-emerald-300' : 'text-amber-300'
                          }`}
                        >
                          +{quest.rewardLumens.toLocaleString(languageInfo.bcp47)}{' '}
                          {t.common.lumens}
                        </div>
                        <div className="text-[11px] text-slate-400 mt-0.5">
                          {completed ? t.quests.claimed : t.common.lumens}
                        </div>
                      </div>
                    </div>

                    <div className="mt-3">
                      <div className="flex items-center justify-between text-[11px] font-mono tabular-nums mb-1.5">
                        <span
                          className={
                            completed ? 'text-emerald-200' : 'text-slate-300'
                          }
                        >
                          {current}/{quest.target} {quest.unitLabel}
                        </span>
                        <span className="text-slate-400">{pct}%</span>
                      </div>
                      <div className="h-1.5 w-full rounded-full bg-black/45 overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all duration-300 ${
                            completed ? 'bg-emerald-400' : 'bg-amber-400'
                          }`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        ) : (
          <>
            {/* 30-Day Activity Sparkline Bar Chart */}
            <div className="mt-4 pb-3.5 border-b border-white/10">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <div className="flex flex-wrap items-center gap-2 text-slate-300">
                  <span className="font-semibold text-white">
                    30-Day Activity
                  </span>
                  <span aria-hidden="true" className="text-slate-500">
                    ·
                  </span>
                  {hoveredPoint ? (
                    <span className="font-mono tabular-nums text-amber-300">
                      {hoveredPoint.weekdayShort}, {hoveredPoint.monthDayLabel}
                      {' · '}
                      {hoveredPoint.loggedIn ? 'Logged In' : 'No Login'}
                      {' · '}
                      {hoveredPoint.completedCount}/{hoveredPoint.totalCount}{' '}
                      Quests
                    </span>
                  ) : (
                    <>
                      <span className="font-mono tabular-nums text-amber-300">
                        {loginDays30}/30 Login Days
                      </span>
                      <span aria-hidden="true" className="text-slate-500">
                        ·
                      </span>
                      <span className="font-mono tabular-nums text-emerald-300">
                        {completedQuests30}/{possibleQuests30} Quests
                      </span>
                    </>
                  )}
                </div>

                <div className="flex items-center gap-3 text-[11px] text-slate-400 shrink-0">
                  <span className="inline-flex items-center gap-1.5">
                    <span
                      aria-hidden="true"
                      className="w-2 h-2 rounded-xs bg-emerald-400"
                    />
                    <span>Quests (1–3)</span>
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span
                      aria-hidden="true"
                      className="w-2 h-2 rounded-xs bg-amber-400"
                    />
                    <span>Login Only</span>
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span
                      aria-hidden="true"
                      className="w-2 h-2 rounded-xs bg-white/15"
                    />
                    <span>Inactive</span>
                  </span>
                </div>
              </div>

              <div
                className="mt-2.5 grid gap-1 items-end h-12"
                style={{ gridTemplateColumns: 'repeat(30, minmax(0, 1fr))' }}
                role="img"
                aria-label={`Last 30 days sparkline: ${loginDays30} login days and ${completedQuests30} completed quests`}
                onMouseLeave={() => setHoveredActivityDate(null)}
              >
                {activity30Days.map((pt) => {
                  const barHeightPct =
                    pt.completedCount >= 3
                      ? 100
                      : pt.completedCount === 2
                        ? 72
                        : pt.completedCount === 1
                          ? 44
                          : pt.loggedIn
                            ? 20
                            : 8;
                  const isInCalendar = recentSevenSet.has(pt.dateKey);
                  const isSelected = selectedDay?.dateKey === pt.dateKey;
                  const barColorClass =
                    pt.completedCount >= 3
                      ? 'bg-emerald-400'
                      : pt.completedCount === 2
                        ? 'bg-emerald-400/80'
                        : pt.completedCount === 1
                          ? 'bg-emerald-400/60'
                          : pt.loggedIn
                            ? 'bg-amber-400/80'
                            : 'bg-white/12';

                  return (
                    <button
                      key={pt.dateKey}
                      type="button"
                      onMouseEnter={() => setHoveredActivityDate(pt.dateKey)}
                      onFocus={() => setHoveredActivityDate(pt.dateKey)}
                      onBlur={() => setHoveredActivityDate(null)}
                      onClick={() => {
                        if (isInCalendar) setSelectedDateKey(pt.dateKey);
                      }}
                      title={`${pt.weekdayShort}, ${pt.monthDayLabel}: ${
                        pt.loggedIn ? 'Logged in' : 'Inactive'
                      } · ${pt.completedCount}/${pt.totalCount} quests`}
                      aria-label={`${pt.monthDayLabel}: ${
                        pt.loggedIn ? 'Logged in' : 'Inactive'
                      }, ${pt.completedCount} of ${pt.totalCount} quests completed`}
                      className={`h-full flex flex-col justify-end items-stretch gap-0.5 group focus:outline-none ${
                        isInCalendar ? 'cursor-pointer' : 'cursor-default'
                      }`}
                    >
                      <div className="flex-1 flex items-end">
                        <span
                          className={`w-full rounded-t-xs transition-opacity ${barColorClass} ${
                            isSelected
                              ? 'ring-1 ring-amber-300 opacity-100'
                              : 'opacity-85 group-hover:opacity-100'
                          }`}
                          style={{ height: `${barHeightPct}%` }}
                        />
                      </div>
                      <span
                        aria-hidden="true"
                        className={`h-0.5 w-full rounded-xs ${
                          pt.loggedIn
                            ? pt.isToday
                              ? 'bg-amber-300'
                              : 'bg-amber-300/65'
                            : 'bg-white/5'
                        }`}
                      />
                    </button>
                  );
                })}
              </div>

              <div className="mt-1.5 flex items-center justify-between text-[10px] font-mono tabular-nums text-slate-400">
                <span>{activity30Days[0]?.monthDayLabel}</span>
                <span>{activity30Days[14]?.monthDayLabel}</span>
                <span className="text-amber-300">Today</span>
              </div>
            </div>

            {/* 7-Day History Summary */}
            <div className="py-3 border-b border-white/10 flex flex-wrap items-center justify-between gap-3 text-xs">
              <div className="flex flex-wrap items-center gap-2 text-slate-300">
                <span className="font-mono tabular-nums text-white font-semibold">
                  {weeklyCompleted}/{weeklyPossible} Quests (7d)
                </span>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums text-amber-300">
                  +{weeklyLumens.toLocaleString()} Lumens Earned
                </span>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums text-slate-300">
                  {activeDaysCount}/7 Quest Days
                </span>
              </div>

              <span className="text-slate-400">
                Select a day to inspect its three objectives
              </span>
            </div>

            {/* 7-Day Calendar Grid */}
            <div
              className="mt-4 grid grid-cols-2 sm:grid-cols-7 gap-2"
              role="grid"
              aria-label="Past 7 days quest completion calendar"
            >
              {historyDays.map((day) => {
                const isSelected = selectedDay?.dateKey === day.dateKey;
                const allDone =
                  day.totalCount > 0 && day.completedCount === day.totalCount;

                return (
                  <button
                    key={day.dateKey}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => setSelectedDateKey(day.dateKey)}
                    className={`rounded-xl border p-2.5 text-left transition-colors flex flex-col justify-between gap-2 cursor-pointer ${
                      isSelected
                        ? 'bg-amber-500/15 border-amber-400/70'
                        : allDone
                          ? 'bg-emerald-500/10 border-emerald-400/35 hover:border-emerald-300/60'
                          : day.completedCount > 0
                            ? 'bg-white/[0.04] border-white/15 hover:border-white/30'
                            : 'bg-white/[0.02] border-white/10 hover:border-white/25'
                    }`}
                  >
                    <div className="flex items-baseline justify-between gap-1">
                      <span className="text-[11px] font-medium text-slate-300">
                        {day.weekdayShort}
                      </span>
                      <span
                        className={`font-mono tabular-nums text-sm font-semibold ${
                          day.isToday ? 'text-amber-300' : 'text-white'
                        }`}
                      >
                        {day.dayNumber}
                      </span>
                    </div>

                    {/* Per-quest completion indicators */}
                    <div className="space-y-1">
                      {day.quests.map((entry, qIdx) => (
                        <div
                          key={entry.quest.id}
                          title={`${entry.quest.title}: ${
                            entry.completed ? 'Completed' : 'Not completed'
                          }`}
                          className={`flex items-center gap-1 text-[10px] leading-tight ${
                            entry.completed
                              ? 'text-emerald-300 font-medium'
                              : 'text-slate-500'
                          }`}
                        >
                          {entry.completed ? (
                            <Check
                              className="w-3 h-3 shrink-0"
                              aria-hidden="true"
                            />
                          ) : (
                            <Minus
                              className="w-3 h-3 shrink-0 opacity-65"
                              aria-hidden="true"
                            />
                          )}
                          <span className="truncate">
                            {qIdx + 1}. {entry.quest.title}
                          </span>
                        </div>
                      ))}
                    </div>

                    <div className="pt-1 border-t border-white/10 flex items-center justify-between text-[10px] font-mono tabular-nums">
                      <span
                        className={
                          allDone
                            ? 'text-emerald-300 font-semibold'
                            : day.completedCount > 0
                              ? 'text-slate-200'
                              : 'text-slate-500'
                        }
                      >
                        {day.completedCount}/{day.totalCount}
                      </span>
                      <span className="text-slate-400">
                        {day.isToday ? 'Today' : day.monthDayLabel}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Selected Calendar Day Breakdown (No nested bordered box) */}
            {selectedDay && (
              <div className="mt-4 pt-4 border-t border-white/10">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div className="font-semibold text-white">
                    {selectedDay.weekdayShort}, {selectedDay.monthDayLabel}
                    {selectedDay.isToday && (
                      <span className="text-amber-300 font-medium">
                        {' '}
                        · Today
                      </span>
                    )}
                  </div>
                  <div className="font-mono tabular-nums text-slate-300">
                    <span>
                      {selectedDay.completedCount}/{selectedDay.totalCount}{' '}
                      Completed
                    </span>
                    <span aria-hidden="true" className="mx-1.5">
                      ·
                    </span>
                    <span className="text-amber-300">
                      +{selectedDay.lumensEarned.toLocaleString()} Lumens
                    </span>
                  </div>
                </div>

                <div className="mt-2.5 divide-y divide-white/10">
                  {selectedDay.quests.map((entry, idx) => (
                    <div
                      key={entry.quest.id}
                      className="py-2.5 flex items-center justify-between gap-4 text-xs"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <span className="font-mono tabular-nums text-[11px] text-slate-400">
                            0{idx + 1}
                          </span>
                          <span className="font-medium text-white truncate">
                            {entry.quest.title}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-400 mt-0.5 truncate">
                          {entry.quest.description}
                        </p>
                      </div>

                      <div className="flex items-center gap-4 shrink-0">
                        <span className="font-mono tabular-nums text-[11px] text-amber-300">
                          +{entry.quest.rewardLumens.toLocaleString()} Lumens
                        </span>
                        <span
                          className={`inline-flex items-center gap-1 min-w-[92px] justify-end font-medium ${
                            entry.completed
                              ? 'text-emerald-300'
                              : 'text-slate-400'
                          }`}
                        >
                          {entry.completed ? (
                            <>
                              <Check className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>Completed</span>
                            </>
                          ) : (
                            <span>
                              {selectedDay.isToday
                                ? 'In Progress'
                                : 'Not Completed'}
                            </span>
                          )}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </>
        )}

        {/* Footer */}
        <div className="mt-5 pt-4 border-t border-white/10 flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs text-slate-400">
            Three new objectives rotate each day. Bonus Lumens are awarded
            automatically on completion.
          </p>
          <button
            type="button"
            onClick={onOpenShop}
            className="px-4 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {t.quests.openSkinShop}
          </button>
        </div>
      </div>
    </div>
  );
};
