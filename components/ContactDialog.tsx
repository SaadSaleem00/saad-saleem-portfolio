import { profile } from "@/lib/content";

const subject = "Shopify project / role inquiry";
const body = `Hi ${profile.name.split(" ")[0]},\n\n`;

export const gmailUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(profile.email)}&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
export const mailtoUrl = `mailto:${profile.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
// Gmail iOS app compose scheme
const gmailAppUrl = `googlegmail:///co?to=${encodeURIComponent(profile.email)}&subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

/**
 * Email pop-up. Any element with data-contact opens it (links keep a mailto: href
 * as a fallback when JavaScript is off).
 */
export function ContactDialog() {
  const js = `(()=>{const d=document.getElementById('cd');if(!d)return;const b=d.querySelector('.cd__copy'),f=d.querySelector('.cd__email');
document.addEventListener('click',e=>{const t=e.target.closest('[data-contact]');if(!t)return;e.preventDefault();b.textContent='Copy';b.classList.remove('is-done');d.showModal();});
d.addEventListener('click',e=>{if(e.target===d||e.target.closest('.cd__close'))d.close();});
b.addEventListener('click',()=>{const done=()=>{b.textContent='Copied!';b.classList.add('is-done');};
const fallback=()=>{const r=document.createRange();r.selectNodeContents(f);const s=getSelection();s.removeAllRanges();s.addRange(r);try{document.execCommand('copy');done();}catch(_){b.textContent='Press Ctrl+C';}};
if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(f.textContent.trim()).then(done,fallback);}else fallback();});
const g=d.querySelector('.cd__btn--gmail'),ua=navigator.userAgent,ios=/iPhone|iPad|iPod/.test(ua)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1),android=/Android/.test(ua);
g.addEventListener('click',e=>{if(!ios&&!android)return;e.preventDefault();
if(android){location.href=g.dataset.mailto;return;}
const t=setTimeout(()=>{if(!document.hidden)location.href=g.dataset.mailto;},1500);
document.addEventListener('visibilitychange',()=>{if(document.hidden)clearTimeout(t);},{once:true});
location.href=g.dataset.app;});})();`;

  return (
    <>
      <dialog id="cd" className="cd" aria-labelledby="cd-title">
        <button className="cd__close" aria-label="Close">
          ×
        </button>
        <span className="cd__badge">
          <i aria-hidden /> Available for work
        </span>
        <h2 id="cd-title">Let&apos;s work together</h2>
        <p className="cd__sub">Remote, on-site or freelance. Copy my email, or open a new message straight away.</p>

        <div className="cd__field">
          <span className="cd__email">{profile.email}</span>
          <button className="cd__copy" type="button">
            Copy
          </button>
        </div>

        <div className="cd__actions">
          <a className="cd__btn cd__btn--gmail" href={gmailUrl} data-app={gmailAppUrl} data-mailto={mailtoUrl} target="_blank" rel="noreferrer">
            <svg viewBox="0 0 48 48" aria-hidden>
              <path fill="#4caf50" d="M45 16.2l-5 2.75-5 4.75V40h7a3 3 0 0 0 3-3V16.2z" />
              <path fill="#1e88e5" d="M3 16.2l3.6 1.7L13 23.7V40H6a3 3 0 0 1-3-3V16.2z" />
              <path fill="#e53935" d="M35 11.2 24 19.45 13 11.2l-1 5.8 1 6.7 11 8.25 11-8.25 1-6.7z" />
              <path fill="#c62828" d="M3 12.3v3.9l10 7.5V11.2L9.9 8.86A4.3 4.3 0 0 0 3 12.3z" />
              <path fill="#fbc02d" d="M45 12.3v3.9l-10 7.5V11.2l3.12-2.34A4.3 4.3 0 0 1 45 12.3z" />
            </svg>
            Open in Gmail
          </a>
          <a className="cd__btn" href={mailtoUrl}>
            <svg viewBox="0 0 24 24" aria-hidden>
              <path d="M3 6.5A1.5 1.5 0 0 1 4.5 5h15A1.5 1.5 0 0 1 21 6.5v11a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 17.5Zm2 .9V17h14V7.4l-7 5.1Zm1.4-.4L12 11l5.6-4Z" fill="currentColor" />
            </svg>
            Mail app
          </a>
          <a className="cd__btn" href={profile.linkedin} target="_blank" rel="noreferrer">
            <svg viewBox="0 0 24 24" aria-hidden>
              <path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5ZM3 9.75h4v11H3Zm6.5 0h3.8v1.5h.06c.53-1 1.83-2.05 3.77-2.05 4.03 0 4.77 2.65 4.77 6.1v5.45h-4v-4.83c0-1.15-.02-2.63-1.6-2.63-1.6 0-1.85 1.25-1.85 2.55v4.91h-4Z" fill="currentColor" />
            </svg>
            LinkedIn
          </a>
        </div>
      </dialog>
      <script id="contact-js" dangerouslySetInnerHTML={{ __html: js }} />
    </>
  );
}
