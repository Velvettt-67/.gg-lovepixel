import React, { useState } from 'react';
import { Hash, Volume2, Sparkles, Send, Smile, Paperclip, ArrowUpRight } from 'lucide-react';
import { DISCORD_CHANNELS } from '../../data/communityData';
import { SITE_CONFIG } from '../../data/siteData';

export const DiscordChannelPreview: React.FC = () => {
  const [activeChannelId, setActiveChannelId] = useState<string>('general');

  const activeChannel =
    DISCORD_CHANNELS.find((c) => c.id === activeChannelId) || DISCORD_CHANNELS[0];

  return (
    <div className="w-full rounded-[28px] overflow-hidden bg-[#240f17] border border-[#e8a8b8]/25 shadow-2xl text-[#fdf2f4]">
      {/* Window Title Bar */}
      <div className="bg-[#1c0b12] px-6 py-3.5 border-b border-white/10 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-full bg-rose-500/80 inline-block" />
            <span className="w-3 h-3 rounded-full bg-amber-500/80 inline-block" />
            <span className="w-3 h-3 rounded-full bg-emerald-500/80 inline-block" />
          </div>
          <span className="text-xs tracking-wider text-[#d39ba9] font-medium ml-4 uppercase">
            LovePixels Discord Client Preview
          </span>
        </div>

        <div className="flex items-center gap-2 text-xs text-[#f5b8c7]">
          <span className="inline-block w-2 h-2 rounded-full bg-emerald-400" />
          <span>Connected</span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 min-h-[520px]">
        {/* Left Sidebar: Channels list */}
        <div className="md:col-span-4 lg:col-span-3 bg-[#1d0a13] p-4 border-r border-white/5 flex flex-col justify-between">
          <div>
            {/* Server Header */}
            <div className="flex items-center justify-between pb-4 mb-4 border-b border-white/10">
              <div className="flex items-center gap-2.5">
                <div className="w-7 h-7 rounded-lg bg-gradient-to-tr from-[#9a3b54] to-[#f7cad5] flex items-center justify-center font-script text-white text-base">
                  L
                </div>
                <div>
                  <h4 className="text-sm font-semibold tracking-wide text-white">
                    {SITE_CONFIG.name}
                  </h4>
                  <span className="text-[10px] text-[#e8a8b8] tracking-wider uppercase">
                    Sanctuary Lounge
                  </span>
                </div>
              </div>
            </div>

            <div className="text-[10px] uppercase tracking-widest text-[#a4687a] font-semibold px-2 mb-2">
              Text & Voice Lounges
            </div>

            <div className="space-y-1">
              {DISCORD_CHANNELS.map((channel) => {
                const isActive = channel.id === activeChannelId;
                const isVoice = channel.id === 'vc-lounge';
                return (
                  <button
                    key={channel.id}
                    onClick={() => setActiveChannelId(channel.id)}
                    className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium transition-all duration-200 text-left ${
                      isActive
                        ? 'bg-[#b54a67]/40 text-white border border-[#e8a8b8]/30 font-semibold'
                        : 'text-[#d39ba9] hover:bg-white/5 hover:text-white'
                    }`}
                    data-cursor-text="CHANNEL"
                  >
                    <div className="flex items-center gap-2 truncate">
                      {isVoice ? (
                        <Volume2 className="w-3.5 h-3.5 text-[#f5b8c7]" />
                      ) : (
                        <Hash className="w-3.5 h-3.5 text-[#e8a8b8]" />
                      )}
                      <span className="truncate">{channel.name}</span>
                    </div>

                    {isActive && (
                      <span className="w-1.5 h-1.5 rounded-full bg-[#f7cad5]" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="pt-4 mt-6 border-t border-white/10">
            <a
              href={SITE_CONFIG.discordInviteUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full flex items-center justify-center gap-2 py-2 px-3 rounded-xl text-xs font-medium text-white bg-[#b54a67] hover:bg-[#9a3b54] transition-colors"
            >
              <span>Join This Room</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>

        {/* Right Pane: Active Channel Messages */}
        <div className="md:col-span-8 lg:col-span-9 bg-[#240f17] flex flex-col justify-between p-5 sm:p-6">
          <div>
            {/* Channel Header */}
            <div className="flex items-center justify-between pb-4 mb-6 border-b border-white/10">
              <div className="flex items-center gap-2.5">
                <Hash className="w-5 h-5 text-[#f5b8c7]" />
                <h3 className="font-semibold text-lg text-white">{activeChannel.name}</h3>
                <span className="text-xs text-[#d39ba9] hidden sm:inline ml-2 border-l border-white/10 pl-3">
                  {activeChannel.topic}
                </span>
              </div>

              <div className="flex items-center gap-1.5 text-xs text-[#e8a8b8] px-3 py-1 rounded-full bg-white/5">
                <Sparkles className="w-3 h-3 text-[#f7cad5]" />
                <span>Soft Moderation</span>
              </div>
            </div>

            {/* Messages Scroll Area */}
            <div className="space-y-4 max-h-[340px] overflow-y-auto pr-2">
              {activeChannel.messages.map((msg) => (
                <div key={msg.id} className="flex items-start gap-3.5 group hover:bg-white/[0.02] p-1.5 rounded-xl transition-colors">
                  <img
                    src={msg.avatar}
                    alt={msg.author}
                    className="w-9 h-9 rounded-full object-cover ring-1 ring-[#e8a8b8]/30 mt-0.5"
                    loading="lazy"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-baseline gap-2">
                      <span
                        className="font-medium text-sm tracking-wide"
                        style={{ color: msg.roleColor }}
                      >
                        {msg.author}
                      </span>
                      <span className="text-[10px] text-[#a4687a]">{msg.time}</span>
                    </div>

                    <p className="text-sm text-[#f5ced7] mt-0.5 leading-relaxed font-sans-clean">
                      {msg.content}
                    </p>

                    {msg.attachment && (
                      <div className="mt-3 max-w-sm rounded-xl overflow-hidden border border-[#e8a8b8]/20 shadow-md">
                        <img
                          src={msg.attachment}
                          alt="Shared media"
                          className="w-full h-44 object-cover"
                          loading="lazy"
                        />
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Chat Input Mockup */}
          <div className="mt-6 pt-3">
            <div className="flex items-center gap-3 bg-[#1d0a13] px-4 py-3 rounded-2xl border border-white/10 text-sm text-[#a4687a]">
              <Paperclip className="w-4 h-4 cursor-pointer hover:text-white transition-colors" />
              <input
                type="text"
                readOnly
                value={`Message #${activeChannel.name}... (Join Discord to chat)`}
                className="bg-transparent flex-1 focus:outline-none text-xs text-[#e8a8b8] cursor-default"
              />
              <Smile className="w-4 h-4 cursor-pointer hover:text-white transition-colors" />
              <a
                href={SITE_CONFIG.discordInviteUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="p-1 rounded-lg bg-[#b54a67] text-white hover:bg-[#9a3b54] transition-colors"
                title="Join LovePixels to chat"
              >
                <Send className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
