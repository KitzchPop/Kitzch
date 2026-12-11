import React, { useMemo, useState } from 'react';
import { LeaderboardEntry } from '../types';
import { Trash2, Trophy } from 'lucide-react';

interface LeaderboardPanelProps {
  entries: LeaderboardEntry[];
  onClearPersonal: () => void;
}

type FilterMode = 'all' | 'mine' | 'cosmo' | 'wanda';

export const LeaderboardPanel: React.FC<LeaderboardPanelProps> = ({
  entries,
  onClearPersonal,
}) => {
  const [filter, setFilter] = useState<FilterMode>('all');

  const filtered = useMemo(() => {
    return entries.filter((entry) => {
      if (filter === 'mine') return entry.isUser;
      if (filter === 'cosmo') return entry.character === 'cosmo';
      if (filter === 'wanda') return entry.character === 'wanda';
      return true;
    });
  }, [entries, filter]);

  const hasUserRuns = entries.some((e) => e.isUser);

  return (
    <div className="bg-white rounded-2xl cartoon-card-pink overflow-hidden">
      <div className="glossy-pink-bar px-5 py-3 flex flex-wrap items-center justify-between gap-3 border-b-2 border-[#831843]">
        <div className="flex items-center gap-2 text-white">
          <Trophy className="w-5 h-5 shrink-0" />
          <h2 className="font-cartoon text-xl tracking-wide whitespace-nowrap">
            North Pole High Scores
          </h2>
        </div>

        {hasUserRuns && (
          <button
            type="button"
            onClick={onClearPersonal}
            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-white/90 text-[#831843] text-xs font-bold border-2 border-[#831843] hover:bg-white transition-colors whitespace-nowrap cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
            Clear My Runs
          </button>
        )}
      </div>

      <div className="p-4 md:p-5">
        {/* Filter Tabs */}
        <div className="flex flex-wrap items-center gap-2 mb-4">
          {(
            [
              { id: 'all', label: 'All Flyers' },
              { id: 'mine', label: 'My Runs' },
              { id: 'cosmo', label: 'Cosmo Flyers' },
              { id: 'wanda', label: 'Wanda Flyers' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={`px-3.5 py-1.5 rounded-xl border-2 text-xs font-extrabold whitespace-nowrap transition-all cursor-pointer ${
                filter === tab.id
                  ? 'bg-sky-200 border-[#1e1b2e] text-[#1e1b2e] shadow-[0_2px_0_#1e1b2e]'
                  : 'bg-slate-50 border-slate-300 text-slate-600 hover:border-slate-500'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Rankings Table */}
        {filtered.length === 0 ? (
          <div className="py-10 text-center bg-sky-50 rounded-xl border-2 border-dashed border-sky-300">
            <p className="font-cartoon text-lg text-[#1e1b2e]">No flights recorded yet!</p>
            <p className="text-xs font-semibold text-slate-600 mt-1">
              Launch Fairly Christmas Dash to put your fairy on the board.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto rounded-xl border-2 border-[#1e1b2e]">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-sky-100 border-b-2 border-[#1e1b2e] text-xs font-extrabold text-slate-700">
                  <th className="py-2.5 px-3 w-14">Rank</th>
                  <th className="py-2.5 px-3">Flyer</th>
                  <th className="py-2.5 px-3">Fairy</th>
                  <th className="py-2.5 px-3 text-right">Stars</th>
                  <th className="py-2.5 px-3 text-right">Score</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-sm">
                {filtered.slice(0, 15).map((entry, idx) => {
                  const rank = idx + 1;
                  return (
                    <tr
                      key={entry.id}
                      className={
                        entry.isUser
                          ? 'bg-amber-50 font-bold'
                          : 'bg-white hover:bg-slate-50'
                      }
                    >
                      <td className="py-2.5 px-3 font-score text-sm">
                        {rank === 1 ? '1st' : rank === 2 ? '2nd' : rank === 3 ? '3rd' : `#${rank}`}
                      </td>
                      <td className="py-2.5 px-3">
                        <div className="font-bold text-[#1e1b2e] leading-tight">
                          {entry.playerName}
                          {entry.isUser ? ' (You)' : ''}
                        </div>
                        <div className="text-xs text-slate-500 font-medium">
                          {entry.holidayTitle} · {entry.recordedAt}
                        </div>
                      </td>
                      <td className="py-2.5 px-3">
                        <span
                          className={`text-xs font-extrabold ${
                            entry.character === 'cosmo'
                              ? 'text-emerald-700'
                              : 'text-pink-700'
                          }`}
                        >
                          {entry.character === 'cosmo' ? 'Cosmo' : 'Wanda'}
                        </span>
                        <div className="text-[11px] text-slate-500 capitalize">
                          {entry.hat} · {entry.wand}
                        </div>
                      </td>
                      <td className="py-2.5 px-3 text-right font-score text-amber-600">
                        {entry.starsCollected}
                      </td>
                      <td className="py-2.5 px-3 text-right font-score text-base text-[#1e1b2e]">
                        {entry.score}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
