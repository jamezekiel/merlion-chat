            {adminPolls.map((poll) => {
              const yesCount = poll.votesYes?.length || 0;
              const noCount = poll.votesNo?.length || 0;
              const isSelfPolled = poll.targetAdminId === currentUser.id;

              return (
                <div
                  key={poll.id}
                  className={`p-4 rounded-xl border text-xs space-y-2 ${
                    darkMode
                      ? "bg-slate-800/50 border-amber-500/30"
                      : "bg-amber-50/40 border-amber-200"
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-bold text-amber-500">
                      Target Admin: {poll.targetAdminName}
                    </span>
                    <span className="opacity-65">
                      Started by {poll.createdByName} • {poll.timestamp}
                    </span>
                  </div>

                  {poll.reasons?.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {poll.reasons.map((r) => (
                        <span
                          key={r}
                          className="px-2 py-0.5 rounded-md bg-amber-500/15 text-amber-500 font-medium"
                        >
                          {r}
                        </span>
                      ))}
                    </div>
                  )}

                  {poll.otherReason && (
                    <p className="opacity-90 italic">"{poll.otherReason}"</p>
                  )}

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-500/20">
                    <div className="flex items-center gap-3 font-semibold">
                      <span className="text-rose-500">Yes (Ban): {yesCount}</span>
                      <span className="text-emerald-500">No (Keep): {noCount}</span>
                    </div>

                    {isSelfPolled ? (
                      <span className="text-[11px] opacity-60 italic">
                        Awaiting Co-Admin decision
                      </span>
                    ) : (
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => onResolveAdminPoll(poll, false)}
                          className="px-3 py-1.5 rounded-lg border border-slate-500/30 hover:bg-slate-500/10 font-semibold cursor-pointer"
                        >
                          {t.dismissPoll}
                        </button>
                        <button
                          type="button"
                          onClick={() => onResolveAdminPoll(poll, true)}
                          className="px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white font-bold cursor-pointer"
                        >
                          {t.confirmBanAdmin}
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
