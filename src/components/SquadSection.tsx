import React, { useMemo, useState } from 'react';
import { TeamMember } from '../types';
import { Search, Users } from 'lucide-react';

interface SquadSectionProps {
  members: TeamMember[];
  onSelectMember: (member: TeamMember) => void;
  searchQuery: string;
  onSearchChange: (val: string) => void;
}

export const MemberPhoto: React.FC<{
  member: TeamMember;
  className?: string;
}> = ({ member, className = '' }) => {
  const [failed, setFailed] = useState(false);
  const initials = member.name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  if (failed) {
    return (
      <div
        className={`flex items-center justify-center font-cartoon text-2xl text-[#1e1b2e] ${
          member.fairyPartner === 'cosmo'
            ? 'bg-gradient-to-br from-emerald-200 to-lime-300'
            : 'bg-gradient-to-br from-pink-200 to-rose-300'
        } ${className}`}
      >
        {initials}
      </div>
    );
  }

  return (
    <img
      src={member.photo}
      alt={`${member.name} (${member.muse})`}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`object-cover ${className}`}
    />
  );
};

export const SquadSection: React.FC<SquadSectionProps> = ({
  members,
  onSelectMember,
  searchQuery,
  onSearchChange,
}) => {
  const [partnerFilter, setPartnerFilter] = useState<'all' | 'cosmo' | 'wanda'>('all');

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return members.filter((m) => {
      if (partnerFilter !== 'all' && m.fairyPartner !== partnerFilter) {
        return false;
      }
      if (!q) return true;
      return (
        m.name.toLowerCase().includes(q) ||
        m.muse.toLowerCase().includes(q) ||
        m.codename.toLowerCase().includes(q) ||
        m.holidayUnit.toLowerCase().includes(q)
      );
    });
  }, [members, partnerFilter, searchQuery]);

  return (
    <div className="bg-white rounded-2xl cartoon-card-pink overflow-hidden">
      <div className="glossy-pink-bar px-5 py-3 flex flex-wrap items-center justify-between gap-3 border-b-2 border-[#831843]">
        <div className="flex items-center gap-2 text-white">
          <Users className="w-5 h-5 shrink-0" />
          <h2 className="font-cartoon text-xl tracking-wide whitespace-nowrap">
            Fairly Christmas Squad ({members.length})
          </h2>
        </div>

        <div className="relative w-full sm:w-56">
          <Search className="w-4 h-4 text-pink-700 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search member or muse..."
            className="w-full pl-9 pr-3 py-1.5 rounded-xl border-2 border-[#831843] bg-white text-xs font-bold text-[#1e1b2e] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-300"
          />
        </div>
      </div>

      <div className="p-4 md:p-5">
        {/* Partner Filter Tabs */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div className="flex flex-wrap items-center gap-2">
            {(
              [
                { id: 'all', label: `All Squad (${members.length})` },
                { id: 'cosmo', label: 'Cosmo Unit' },
                { id: 'wanda', label: 'Wanda Unit' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setPartnerFilter(tab.id)}
                className={`px-3.5 py-1.5 rounded-xl border-2 text-xs font-extrabold whitespace-nowrap transition-all cursor-pointer ${
                  partnerFilter === tab.id
                    ? 'bg-emerald-200 border-[#1e1b2e] text-[#1e1b2e] shadow-[0_2px_0_#1e1b2e]'
                    : 'bg-slate-50 border-slate-300 text-slate-600 hover:border-slate-500'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
          <span className="text-xs font-semibold text-slate-500">
            Click any card for member bio
          </span>
        </div>

        {filtered.length === 0 ? (
          <div className="py-10 text-center bg-sky-50 rounded-xl border-2 border-dashed border-sky-300">
            <p className="font-cartoon text-lg text-[#1e1b2e]">No fairy squad members found</p>
            <p className="text-xs font-semibold text-slate-600 mt-1">
              Try clearing your search filter.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {filtered.map((member) => {
              const isCosmo = member.fairyPartner === 'cosmo';
              return (
                <button
                  key={member.id}
                  type="button"
                  onClick={() => onSelectMember(member)}
                  className="group text-left bg-gradient-to-b from-white to-sky-50 rounded-2xl border-3 border-[#1e1b2e] shadow-[0_4px_0_#1e1b2e] hover:-translate-y-0.5 transition-transform overflow-hidden cursor-pointer flex flex-col"
                >
                  <div className="relative w-full aspect-[4/3] bg-slate-100 overflow-hidden border-b-2 border-[#1e1b2e]">
                    <MemberPhoto
                      member={member}
                      className="w-full h-full group-hover:scale-105 transition-transform duration-300"
                    />
                    <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/75 via-black/30 to-transparent" />
                    <div className="absolute bottom-2 left-3 right-3 flex items-end justify-between gap-2 text-white">
                      <span className="text-xs font-bold truncate drop-shadow">
                        {member.codename}
                      </span>
                      <span
                        className={`text-[11px] font-extrabold px-2 py-0.5 rounded-md border border-[#1e1b2e] shrink-0 ${
                          isCosmo
                            ? 'bg-emerald-300 text-[#1e1b2e]'
                            : 'bg-pink-300 text-[#1e1b2e]'
                        }`}
                      >
                        {isCosmo ? 'Cosmo' : 'Wanda'}
                      </span>
                    </div>
                  </div>

                  <div className="p-3.5 flex-1 flex flex-col justify-between">
                    <div>
                      <h3 className="font-cartoon text-lg text-[#1e1b2e] leading-snug">
                        {member.name}
                      </h3>
                      <p className="text-xs font-semibold text-slate-600 mt-0.5">
                        {member.muse} · {member.holidayUnit}
                      </p>
                    </div>
                    <div className="mt-2.5 pt-2 border-t border-slate-200 flex items-center justify-between text-xs">
                      <span className="font-bold text-pink-700">Arcade Best</span>
                      <span className="font-score text-sm text-[#1e1b2e]">
                        {member.signatureScore} pts
                      </span>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
