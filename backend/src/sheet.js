// Portable shot sheet. All frames are relative to the extracted archive.
function escape(value) {
  return value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
}
export function shotSheet({ title, shots }) {
  const total = shots.reduce((n, s) => n + s.durationSeconds, 0);
  return `<!doctype html><html lang="en"><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${escape(title)}</title>
<style>
*{box-sizing:border-box}body{font:16px/1.55 system-ui,sans-serif;color:#192426;background:white;max-width:1024px;margin:4vw auto;padding:0 4vw;overflow-wrap:anywhere}
header{border-bottom:2px solid #172826;padding-bottom:22px}h1{font-size:2.4em;line-height:1.2;margin:.35em 0}small{font:600 12px/1.6 monospace;letter-spacing:.1em;text-transform:uppercase;color:#426660}article{display:grid;grid-template-columns:48% 1fr;gap:24px;border-bottom:1px solid #ccd5d4;padding:23px 0;break-inside:avoid}img{display:block;width:100%}p{white-space:pre-wrap;margin:.5em 0}blockquote{margin:.7em 0;border-left:3px solid #a6c1bc;padding-left:1em;white-space:pre-wrap}
@media screen and (max-width:600px){article{grid-template-columns:1fr;gap:12px}}@media print{body{padding:0;margin:0;font-size:11pt}article{padding:14px 0}}
</style>
<header><small>DramaCanvas &nbsp; / &nbsp; Storyboard</small><h1>${escape(title)}</h1>${shots.length} shots &nbsp; · &nbsp; ${+total.toFixed(2)} s</header>
${shots
  .map((s, i) => {
    const no = String(i + 1).padStart(2, '0');
    return `<article><img src="frames/${no}.png" alt="Shot ${no}"><section><small>${no} &nbsp; / &nbsp; ${s.framing} &nbsp; · &nbsp; ${s.durationSeconds} s</small><p>${escape(s.description)}</p>${s.dialogue ? `<blockquote>${escape(s.dialogue)}</blockquote>` : ''}</section></article>`;
  })
  .join('\n')}</html>`;
}
