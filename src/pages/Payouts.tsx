import React, { useState } from 'react';
import { ArrowUpRight, CheckCircle2, ShieldCheck, HelpCircle, Receipt, ExternalLink } from 'lucide-react';
import { SITE_CONFIG } from '../data/siteData';
import { PAYOUT_METRICS, RECENT_VERIFIED_PAYOUTS, PAYOUT_FAQ, type PayoutProof } from '../data/payoutData';

export const Payouts: React.FC = () => {
  const [selectedProof, setSelectedProof] = useState<PayoutProof | null>(null);

  return (
    <div className="w-full pt-32 pb-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      {/* Editorial Header */}
      <section className="text-center max-w-3xl mx-auto mb-16 sm:mb-20">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#f8e5eb] border border-[#e8a8b8]/30 text-xs font-semibold uppercase tracking-widest text-[#9a3b54] mb-4">
          <ShieldCheck className="w-3.5 h-3.5 text-[#d3738b]" />
          <span>Verifiable Proof of Trust</span>
        </div>

        <h1 className="font-display text-5xl sm:text-6xl lg:text-7xl text-[#2c0e18] font-normal tracking-tight mb-6">
          Rewards Delivered
        </h1>

        <p className="font-editorial text-xl sm:text-2xl text-[#452b35] leading-relaxed">
          LovePixels believes true community recognition means prompt, transparent reward payouts. Explore verified transaction proofs, recent event champions, and recipient reviews.
        </p>
      </section>

      {/* Unified Key Statistics Matrix (100% consistent with siteData) */}
      <section className="mb-20">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 p-8 rounded-[32px] liquid-glass shadow-sm">
          <div className="text-center p-4">
            <span className="font-editorial text-4xl sm:text-5xl font-bold text-[#b54a67]">
              {PAYOUT_METRICS.totalRewards}
            </span>
            <div className="text-xs uppercase font-semibold tracking-wider text-[#2c0e18] mt-2">
              Total Rewards Distributed
            </div>
            <div className="text-[11px] text-[#702b3d] font-semibold mt-0.5">Prompt UPI & direct awards</div>
          </div>

          <div className="text-center p-4 border-t sm:border-t-0 sm:border-l border-[#e8a8b8]/20">
            <span className="font-editorial text-4xl sm:text-5xl font-bold text-[#b54a67]">
              {PAYOUT_METRICS.verifiedWinners}
            </span>
            <div className="text-xs uppercase font-semibold tracking-wider text-[#2c0e18] mt-2">
              Verified Champions
            </div>
            <div className="text-[11px] text-[#702b3d] font-semibold mt-0.5">Across all creative salons</div>
          </div>

          <div className="text-center p-4 border-t lg:border-t-0 lg:border-l border-[#e8a8b8]/20">
            <span className="font-editorial text-4xl sm:text-5xl font-bold text-[#b54a67]">
              {PAYOUT_METRICS.successRate}
            </span>
            <div className="text-xs uppercase font-semibold tracking-wider text-[#2c0e18] mt-2">
              Fulfillment Rate
            </div>
            <div className="text-[11px] text-[#702b3d] font-semibold mt-0.5">Zero unfulfilled prize claims</div>
          </div>

          <div className="text-center p-4 border-t sm:border-t-0 sm:border-l border-[#e8a8b8]/20">
            <span className="font-editorial text-4xl sm:text-5xl font-bold text-[#b54a67]">
              {PAYOUT_METRICS.eventsRewarded}
            </span>
            <div className="text-xs uppercase font-semibold tracking-wider text-[#2c0e18] mt-2">
              Events Rewarded
            </div>
            <div className="text-[11px] text-[#702b3d] font-semibold mt-0.5">Since founding in 2025</div>
          </div>
        </div>
      </section>

      {/* Admin Statement Card */}
      <section className="mb-20">
        <div className="p-8 sm:p-10 rounded-3xl bg-gradient-to-r from-[#fdf2f4] via-[#faf6f2] to-[#f8e5eb] border border-[#e8a8b8]/40 shadow-xs relative overflow-hidden">
          <div className="relative z-10 max-w-3xl">
            <span className="text-xs uppercase font-semibold tracking-widest text-[#9a3b54]">
              STATEMENT FROM SERVER LEADERSHIP
            </span>
            <blockquote className="font-editorial text-xl sm:text-2xl text-[#2c0e18] italic mt-3 mb-4 leading-relaxed">
              {PAYOUT_METRICS.adminMessage}
            </blockquote>
            <p className="font-sans-clean text-xs font-semibold uppercase tracking-wider text-[#702b3d]">
              {PAYOUT_METRICS.adminSignoff}
            </p>
          </div>
        </div>
      </section>

      {/* Verified Payout Proofs Ledger */}
      <section className="mb-24">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 gap-4">
          <div>
            <span className="text-xs uppercase font-semibold tracking-wider text-[#9a3b54]">
              TRANSPARENCY LEDGER
            </span>
            <h2 className="font-display text-3xl sm:text-4xl text-[#2c0e18] mt-1">
              Recent Verified Dispatches
            </h2>
            <p className="font-editorial text-base text-[#452b35] mt-1">
              Every payout is backed by transparent transaction reference IDs and audited in Discord.
            </p>
          </div>

          <a
            href={SITE_CONFIG.discordInviteUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#b54a67] hover:underline"
          >
            <span>View #giveaways receipts</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>

        <div className="space-y-4">
          {RECENT_VERIFIED_PAYOUTS.map((proof) => (
            <div
              key={proof.id}
              onClick={() => setSelectedProof(proof)}
              className="p-6 rounded-2xl liquid-glass hover:border-[#d3738b]/50 shadow-xs hover:shadow-md transition-all cursor-pointer flex flex-col md:flex-row md:items-center justify-between gap-4"
              data-cursor-text="INSPECT"
            >
              <div className="flex items-start sm:items-center gap-4">
                <div className="w-10 h-10 rounded-xl bg-[#f8e5eb] text-[#b54a67] flex items-center justify-center shrink-0">
                  <Receipt className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-sans-clean font-semibold text-base text-[#2c0e18]">
                      {proof.eventTitle}
                    </h3>
                    <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-emerald-100 text-emerald-800">
                      {proof.status}
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-3 text-xs text-[#702b3d] mt-1 font-medium">
                    <span>Winner: <strong className="text-[#2c0e18]">{proof.recipientHandle}</strong></span>
                    <span>•</span>
                    <span>Ref: <code className="bg-[#faf6f2] px-1 py-0.5 rounded text-[#2c0e18]">{proof.transactionRef}</code></span>
                    <span>•</span>
                    <span>{proof.date}</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between md:justify-end gap-6 pt-3 md:pt-0 border-t md:border-t-0 border-[#e8a8b8]/20">
                <div className="text-right">
                  <div className="font-editorial text-2xl font-bold text-[#b54a67]">
                    {proof.amount}
                  </div>
                  <div className="text-[10px] uppercase tracking-wider text-[#702b3d] font-semibold">
                    via {proof.paymentMethod}
                  </div>
                </div>

                <button
                  type="button"
                  className="px-3.5 py-1.5 rounded-full text-xs font-medium text-[#b54a67] bg-[#f8e5eb] hover:bg-[#b54a67] hover:text-white transition-colors"
                >
                  View Proof
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Transaction Inspection Modal with Liquid Glass Backdrop */}
      {selectedProof && (
        <div
          className="fixed inset-0 z-50 bg-[#16070e]/80 backdrop-blur-xl flex items-center justify-center p-4"
          onClick={() => setSelectedProof(null)}
        >
          <div
            className="w-full max-w-md liquid-glass rounded-3xl p-6 sm:p-8 shadow-2xl border border-white/70"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-4 border-b border-[#e8a8b8]/20 mb-6">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#9a3b54]">
                <ShieldCheck className="w-4 h-4 text-[#16a34a]" />
                <span>Verified Payout Ledger Record</span>
              </div>
              <button
                onClick={() => setSelectedProof(null)}
                className="text-sm font-bold text-[#452b35] hover:text-black"
              >
                ✕
              </button>
            </div>

            <div className="text-center py-4 mb-6">
              <span className="text-xs uppercase tracking-wider text-[#702b3d] font-semibold">Disbursed Amount</span>
              <div className="font-editorial text-4xl font-bold text-[#b54a67] mt-1">
                {selectedProof.amount}
              </div>
              <span className="text-xs text-[#16a34a] font-medium flex items-center justify-center gap-1 mt-1">
                <CheckCircle2 className="w-3.5 h-3.5" /> Direct {selectedProof.paymentMethod} Transfer
              </span>
            </div>

            <div className="space-y-3 text-xs bg-white p-4 rounded-2xl border border-[#e8a8b8]/20 mb-6">
              <div className="flex justify-between">
                <span className="text-[#702b3d] font-medium">Event:</span>
                <span className="font-semibold text-[#2c0e18]">{selectedProof.eventTitle}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#702b3d] font-medium">Winner Handle:</span>
                <span className="font-semibold text-[#2c0e18]">{selectedProof.recipientHandle}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#702b3d] font-medium">Transaction Hash:</span>
                <code className="text-[#b54a67]">{selectedProof.transactionRef}</code>
              </div>
              <div className="flex justify-between">
                <span className="text-[#702b3d] font-medium">Dispatch Date:</span>
                <span className="text-[#2c0e18]">{selectedProof.date}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#702b3d] font-medium">Notes:</span>
                <span className="text-[#2c0e18] italic">{selectedProof.verificationNote}</span>
              </div>
            </div>

            <button
              onClick={() => setSelectedProof(null)}
              className="w-full py-3 rounded-full text-xs font-semibold uppercase tracking-wider text-white bg-[#b54a67] hover:bg-[#9a3b54] transition-all"
            >
              Close Receipt
            </button>
          </div>
        </div>
      )}

      {/* Payout FAQ with Liquid Glass */}
      <section className="mb-24">
        <div className="p-8 sm:p-12 rounded-[32px] liquid-glass shadow-sm max-w-4xl mx-auto">
          <div className="text-center max-w-xl mx-auto mb-10">
            <span className="text-xs font-semibold uppercase tracking-widest text-[#9a3b54]">
              FAQ & CLAIM POLICIES
            </span>
            <h2 className="font-display text-3xl sm:text-4xl text-[#2c0e18] mt-1 mb-2">
              Reward Fulfillment Protocol
            </h2>
          </div>

          <div className="space-y-4">
            {PAYOUT_FAQ.map((item, idx) => (
              <div key={idx} className="p-5 rounded-2xl bg-[#faf6f2] border border-[#e8a8b8]/20">
                <h3 className="font-display text-lg text-[#2c0e18] mb-1.5 flex items-center gap-2">
                  <HelpCircle className="w-4 h-4 text-[#b54a67]" />
                  <span>{item.q}</span>
                </h3>
                <p className="font-editorial text-sm sm:text-base text-[#452b35] leading-relaxed">
                  {item.a}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Claim a Reward CTA */}
      <section className="text-center max-w-2xl mx-auto">
        <h3 className="font-display text-3xl text-[#2c0e18] mb-3">
          Won a salon or community prize?
        </h3>
        <p className="font-editorial text-lg text-[#452b35] mb-6">
          Open a reward claim ticket in #giveaways on our official Discord server. Payouts are dispatched within 48 hours.
        </p>
        <a
          href={SITE_CONFIG.discordInviteUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 px-8 py-3.5 rounded-full text-xs font-semibold uppercase tracking-wider text-white bg-[#b54a67] hover:bg-[#9a3b54] transition-all"
        >
          <span>Open Claim Ticket in Discord</span>
          <ArrowUpRight className="w-4 h-4" />
        </a>
      </section>
    </div>
  );
};
