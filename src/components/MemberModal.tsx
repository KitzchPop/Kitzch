import React, { useEffect } from 'react';
import { TeamMember } from '../types';
import { MemberPhoto } from './SquadSection';
import { X } from 'lucide-react';

interface MemberModalProps {
  member: TeamMember | null;
  onClose: () => void;
}

export const MemberModal: React.FC<MemberModalProps> = ({ member, onClose }) => {
  useEffect(() => {
    if (!member) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [member, onClose]);

  if (!member) return null;

  const isCosmo = member.fairyPartner === 'cosmo';

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/65 flex items-center justify-center p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="member-modal-title"
    >
      <div
        className="bg-white rounded-2xl border-3 border-[#1e1b2e] shadow-[0_8px_0_#1e1b2e] max-w-md w-full overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="glossy-pink-bar px-5 py-3 flex items-center justify-between border-b-2 border-[#831843]">
          <span className="font-cartoon text-lg text-white">
            Fairy Squad Profile
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="w-8 h-8 rounded-lg bg-white text-[#1e1b2e] border-2 border-[#1e1b2e] flex items-center justify-center hover:bg-amber-200 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5">
          <div className="w-full aspect-[4/3] rounded-xl border-3 border-[#1e1b2e] overflow-hidden bg-sky-50">
            <MemberPhoto member={member} className="w-full h-full" />
          </div>

          <div className="mt-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 id="member-modal-title" className="font-cartoon text-2xl text-[#1e1b2e]">
                  {member.name}
                </h3>
                <p className="text-sm font-bold text-slate-600">
                  {member.muse} · {member.codename}
                </p>
              </div>
              <span
                className={`text-xs font-extrabold px-2.5 py-1 rounded-lg border-2 border-[#1e1b2e] shrink-0 ${
                  isCosmo ? 'bg-emerald-300 text-[#1e1b2e]' : 'bg-pink-300 text-[#1e1b2e]'
                }`}
              >
                {isCosmo ? 'Cosmo Squad' : 'Wanda Squad'}
              </span>
            </div>

            <div className="mt-3 text-xs font-bold text-pink-700">
              {member.holidayUnit} · High Score {member.signatureScore} pts
            </div>

            <p className="mt-3 text-sm text-slate-700 leading-relaxed">
              {member.bio}
            </p>

            <div className="mt-4 p-3 rounded-xl bg-sky-50 border-2 border-sky-200 text-xs font-semibold text-sky-950">
              "{member.wishQuote}"
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
