import React, { useState } from 'react';
import { X, Copy, Check, ExternalLink, ShieldAlert, AlertCircle, CheckCircle2 } from 'lucide-react';

export interface AuthNoticeData {
  type: 'unconfigured' | 'error' | 'cancelled' | 'success';
  title: string;
  message: string;
  missing?: string[];
  redirectUri?: string;
  detail?: string;
}

interface AuthNoticeModalProps {
  notice: AuthNoticeData | null;
  onClose: () => void;
}

export const AuthNoticeModal: React.FC<AuthNoticeModalProps> = ({ notice, onClose }) => {
  const [copied, setCopied] = useState(false);

  if (!notice) return null;

  const isDevelopment = import.meta.env.DEV || window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';
  const redirectUri = notice.redirectUri || `${window.location.origin}/api/auth/discord/callback`;

  const envSnippet = `# Place in project root: .env
DISCORD_CLIENT_ID=your_discord_client_id
DISCORD_CLIENT_SECRET=your_discord_client_secret
DISCORD_REDIRECT_URI=${redirectUri}
`;

  const handleCopy = () => {
    navigator.clipboard.writeText(envSnippet);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-[#2d1b22]/55 backdrop-blur-md animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-notice-title"
    >
      <div
        className="relative w-full max-w-xl bg-[#fcf6f4] rounded-[32px] border border-[#e6cfd4] shadow-2xl overflow-hidden text-[#2d1b22]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header Bar */}
        <div className="px-6 py-4 border-b border-[#ead8dc] flex items-center justify-between bg-[#f6ebe8]">
          <div className="flex items-center gap-3">
            <div
              className={`w-9 h-9 rounded-full flex items-center justify-center ${
                notice.type === 'unconfigured'
                  ? 'bg-[#faebd0] text-[#8c682e] border border-[#e5c78e]'
                  : notice.type === 'error'
                  ? 'bg-[#f8dfe4] text-[#9c3f57] border border-[#e6b3bf]'
                  : notice.type === 'cancelled'
                  ? 'bg-[#f1e6ec] text-[#6d465a] border border-[#dac3cf]'
                  : 'bg-[#dfeee7] text-[#2f5d4b] border border-[#b4d6c7]'
              }`}
            >
              {notice.type === 'unconfigured' && <ShieldAlert className="w-5 h-5" />}
              {notice.type === 'error' && <AlertCircle className="w-5 h-5" />}
              {notice.type === 'cancelled' && <AlertCircle className="w-5 h-5" />}
              {notice.type === 'success' && <CheckCircle2 className="w-5 h-5" />}
            </div>
            <div>
              <h2 id="auth-notice-title" className="font-display text-lg text-[#2d1b22] font-normal">
                {notice.title}
              </h2>
              <span className="text-[11px] text-[#5c434d] font-sans">
                LovePixels Discord Community Authentication
              </span>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-full bg-white/80 border border-[#e6cfd4] text-[#2d1b22] hover:bg-white transition-all"
            aria-label="Close notice"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6 space-y-4">
          <p className="font-editorial text-sm text-[#4a323b] leading-relaxed">
            {notice.message}
          </p>

          {notice.type === 'unconfigured' && isDevelopment && (
            <div className="space-y-4">
              <div className="p-4 rounded-2xl bg-[#2d1f26] border border-[#4a333e] text-[#faf3f0]">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[11px] font-mono uppercase tracking-wider text-[#f3d7a4]">
                    Target File: <code className="text-white">.env</code> in project root
                  </span>
                  <button
                    onClick={handleCopy}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold bg-white/10 hover:bg-white/20 text-white transition-all"
                    title="Copy environment template"
                  >
                    {copied ? <Check className="w-3.5 h-3.5 text-[#7cc4a6]" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copied ? 'Copied' : 'Copy'}</span>
                  </button>
                </div>
                <pre className="font-mono text-xs text-[#f5e6c8] overflow-x-auto p-3 rounded-xl bg-black/25 whitespace-pre">
                  {envSnippet}
                </pre>
              </div>

              {/* Developer Instructions */}
              <div className="p-4 rounded-2xl bg-[#f6ebe8] border border-[#ead8dc] text-xs text-[#4a323b] space-y-2">
                <div className="font-semibold text-[#2d1b22] flex items-center gap-1.5">
                  <span>How to connect your existing Discord application:</span>
                </div>
                <ol className="list-decimal list-inside space-y-1 text-[11px] text-[#5c434d] leading-relaxed">
                  <li>
                    Open your bot application in the{' '}
                    <a
                      href="https://discord.com/developers/applications"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[#9c3f57] underline font-semibold hover:text-[#2d1b22] inline-flex items-center gap-0.5"
                    >
                      <span>Discord Developer Portal</span>
                      <ExternalLink className="w-3 h-3 inline" />
                    </a>.
                  </li>
                  <li>
                    Navigate to the <strong className="text-[#2d1b22]">OAuth2</strong> tab.
                  </li>
                  <li>
                    Copy your <strong className="text-[#2d1b22]">Client ID</strong> and paste it as <code className="text-[#9c3f57]">DISCORD_CLIENT_ID</code> in <code className="text-[#2d1b22]">.env</code>.
                  </li>
                  <li>
                    Generate or copy your <strong className="text-[#2d1b22]">Client Secret</strong> (under OAuth2) and paste it as <code className="text-[#9c3f57]">DISCORD_CLIENT_SECRET</code> in <code className="text-[#2d1b22]">.env</code>.
                    <br />
                    <span className="text-[#8c682e] font-semibold">Important:</span> Do not use your Bot Token as the Client Secret.
                  </li>
                  <li>
                    Under <strong className="text-[#2d1b22]">Redirects</strong> on the same page, add:
                    <div className="font-mono bg-[#2d1f26] px-2 py-1 rounded mt-1 text-[#f3d7a4] select-all">
                      {redirectUri}
                    </div>
                  </li>
                  <li>Click <strong className="text-[#2d1b22]">Save Changes</strong> in the Discord portal and restart the backend.</li>
                </ol>
              </div>
            </div>
          )}

          {notice.type === 'unconfigured' && !isDevelopment && (
            <div className="p-4 rounded-2xl bg-[#f6ebe8] border border-[#ead8dc] text-xs text-[#5c434d] leading-relaxed">
              Discord OAuth login is currently undergoing maintenance. The website continues to support full public reading of all verified channels.
            </div>
          )}

          {notice.detail && (
            <div className="p-3 rounded-xl bg-[#f8dfe4] border border-[#e6b3bf] text-xs font-mono text-[#7d2f43] overflow-x-auto">
              {notice.detail}
            </div>
          )}
        </div>

        {/* Action Button Footer */}
        <div className="px-6 py-4 bg-[#f6ebe8] border-t border-[#ead8dc] flex items-center justify-end gap-3">
          <button
            onClick={onClose}
            className="px-6 py-2 rounded-full text-xs font-semibold uppercase tracking-wider text-white bg-gradient-to-r from-[#b8566d] to-[#9c3f57] hover:shadow-md transition-all"
          >
            Got it
          </button>
        </div>
      </div>
    </div>
  );
};
