const dateFormat = new Intl.DateTimeFormat('ru-RU', {
  dateStyle: 'short',
  timeStyle: 'short',
  timeZone: 'Europe/Moscow',
});

function escape(value) {
  return String(value).replace(/[&<>"']/g, character => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  })[character]);
}

export function adminPage(rows) {
  const visible = rows.slice(0, 50);
  const entries = visible.map(row => {
    const phone = row.phone.replace(/[^\d+]/g, '');
    const service = [row.service, row.option].filter(Boolean).map(escape).join(' · ');
    return `<article>
      <h2>${escape(row.name)}</h2>
      <a href="tel:${phone}">${escape(row.phone)}</a>
      <p>${service}</p>
      <p class="meta">${[row.doctor, row.time, dateFormat.format(new Date(row.created_at))].filter(Boolean).map(escape).join(' · ')}</p>
    </article>`;
  }).join('');
  return `<!doctype html>
<html lang="ru"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow"><title>Заявки · А пломб</title>
<style>
*{box-sizing:border-box}body{margin:0;padding:24px;background:#edf6fd;color:#172a3a;font:16px/1.5 system-ui,sans-serif}
main{max-width:760px;margin:auto}header{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:12px;margin-bottom:16px}
h1,h2,p{margin:0}h1{font-size:clamp(28px,6vw,46px);letter-spacing:-.05em}h2{font-size:20px;overflow-wrap:anywhere}
a{color:#154b70;text-underline-offset:3px}article{display:grid;gap:4px;padding:18px;margin-block:9px;border-radius:16px;background:white;border:1px solid #d5e5f1}
.meta{color:#4b6175;font-size:14px;overflow-wrap:anywhere}nav{margin-top:20px}
</style></head>
<body><main>
<header><h1>Заявки на приём</h1><a href="/admin">К новым заявкам</a></header>
${entries || '<p>Заявок пока нет.</p>'}
${rows.length > 50 ? `<nav><a href="?before=${visible.at(-1).id}">Более ранние заявки →</a></nav>` : ''}
</main></body></html>`;
}
