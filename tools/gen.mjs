// tools/gen.mjs <תיקיית הריפואים> — יוצר מהתצורה של כל אפליקציה את דף הבית, ולכל אפליקציה — «אודות» ו«מדיניות פרטיות».
// המקור — app.config.js שבריפו של כל אפליקציה (השם, התיאור, הצבע והאייקון); הדפים נוצרים ואינם נערכים ביד.
// ריצה שנייה — אפס שינוי, ו---check מפיל כשהעץ נבדל.
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import vm from 'node:vm';

const ROOT = dirname(dirname(new URL(import.meta.url).pathname));
const [repos, flag] = process.argv.slice(2);
if (!repos) { console.error('שימוש: node tools/gen.mjs <תיקיית הריפואים> [--check]'); process.exit(1); }
const SITE = 'https://ygtotlrl-lab.github.io';
// הכתובת לפניות — אחת לכל הדפים
const CONTACT = 'ygtotlrl@gmail.com';
const MARK = 'נוצר ב-tools/gen.mjs מהתצורה של כל אפליקציה — אינו נערך ביד';
// האפליקציות שנכנסים אליהן בחשבון Google, בסדר העמודות שבטבלת התשתית — ותווית לזו ששמה זהה לאחרת
const APPS = [['yoman-avoda'], ['schar-limud'], ['gius'], ['gius-rag', 'בית חב״ד רמת אביב ג׳'], ['ha-kupa'], ['shiurim']];

const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
function appOf([key, tag]) {
  const box = { self: {} };
  vm.runInNewContext(readFileSync(join(repos, key, 'app.config.js'), 'utf8'), box);
  const A = box.self.APP;
  const icon = ['svg', 'png'].map(x => `design/icon-master.${x}`).find(f => existsSync(join(repos, key, f)));
  if (!icon) throw new Error(`${key} — אין design/icon-master`);
  return { key, name: A.name, tag: tag || '', desc: A.description, color: A.colors.theme, icon: `/${key}/${icon}` };
}
const apps = APPS.map(appOf);

const page = (title, color, body) => `<!DOCTYPE html>
<!-- ${MARK} -->
<html lang="he" dir="rtl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="color-scheme" content="light dark">
<meta name="theme-color" content="${color}">
<title>${esc(title)}</title>
<link rel="stylesheet" href="/site.css">
</head>
<body style="--app:${color}">
${body}
</body>
</html>
`;
const fullName = a => a.name + (a.tag ? ' · ' + a.tag : '');
const head = (a, sub) => `<header class="top"><div class="in">
<img class="ic" src="${a.icon}" alt="" width="64" height="64">
<div><h1>${esc(fullName(a))}</h1><p>${esc(sub)}</p></div>
</div></header>`;
const foot = a => `<footer class="foot"><a href="/">כל האפליקציות</a>${a ? ` · <a href="/about/${a.key}/">אודות</a> · <a href="/privacy/${a.key}/">מדיניות פרטיות</a>` : ''} · <a href="mailto:${CONTACT}">${CONTACT}</a></footer>`;

const about = a => page(fullName(a), a.color, `${head(a, a.desc)}
<main class="in">
<section class="card">
<h2>על האפליקציה</h2>
<p>${esc(a.desc)}</p>
<p>האפליקציה פנימית: הכניסה בחשבון Google, ורק משתמשים שהמנהל אישר נכנסים אליה. היא עובדת בדפדפן ובאפליקציה לאנדרואיד, וגם בלי רשת.</p>
</section>
<p class="acts"><a class="btn" href="/${a.key}/">כניסה לאפליקציה</a><a class="btn out" href="/privacy/${a.key}/">מדיניות פרטיות</a></p>
</main>
${foot(a)}`);

const privacy = a => page('מדיניות פרטיות — ' + fullName(a), a.color, `${head(a, 'מדיניות פרטיות')}
<main class="in">
<section class="card">
<h2>מה נאסף בכניסה עם Google</h2>
<p>כתובת המייל והשם שבחשבון Google — כדי לזהות את המשתמש מול רשימת המשתמשים שאושרו. האפליקציה אינה מקבלת את הסיסמה, ואין לה גישה לאנשי הקשר, לקבצים או לשום מידע אחר בחשבון.</p>
</section>
<section class="card">
<h2>הנתונים שמוזנים באפליקציה</h2>
<p>מה שהמשתמשים מזינים נשמר במסד הנתונים של האפליקציה (Supabase), ועותק ממנו נשמר במכשיר, כדי שהאפליקציה תעבוד גם בלי רשת. הגישה אליהם — רק למשתמשים שאושרו.</p>
</section>
<section class="card">
<h2>התראות ויומן פעולות</h2>
<p>מי שמפעיל התראות — נשמר מזהה ההתראות של המכשיר, כדי לשלוח אליו. הכניסות והפעולות נרשמות ביומן, לצורכי אבטחה ושחזור.</p>
</section>
<section class="card">
<h2>שיתוף עם אחרים</h2>
<p>המידע אינו נמכר, אינו מועבר לאחרים ואינו משמש לפרסום. הוא עובר רק דרך שירותי התשתית של האפליקציה: Google (כניסה והתראות), Supabase (מסד הנתונים) ו-GitHub (אירוח).</p>
</section>
<section class="card">
<h2>עיון ומחיקה</h2>
<p>אפשר לבקש לעיין במידע או למחוק אותו — בפנייה ל-<a href="mailto:${CONTACT}">${CONTACT}</a>.</p>
</section>
</main>
${foot(a)}`);

const home = page('האפליקציות', '#3A6BBE', `<header class="top"><div class="in"><div><h1>האפליקציות</h1><p>אפליקציות פנימיות — הכניסה רק למשתמשים שאושרו</p></div></div></header>
<main class="in"><ul class="apps">
${apps.map(a => `<li style="--app:${a.color}"><a href="/about/${a.key}/"><img class="ic" src="${a.icon}" alt="" width="48" height="48"><span><b>${esc(fullName(a))}</b><small>${esc(a.desc)}</small></span></a></li>`).join('\n')}
</ul></main>
${foot(null)}`);

const out = { 'index.html': home };
for (const a of apps) { out[`about/${a.key}/index.html`] = about(a); out[`privacy/${a.key}/index.html`] = privacy(a); }
let diff = 0;
for (const [f, txt] of Object.entries(out)) {
  const p = join(ROOT, f);
  const cur = existsSync(p) ? readFileSync(p, 'utf8') : null;
  if (cur === txt) continue;
  diff++;
  if (flag === '--check') { console.error('נבדל — ' + f); continue; }
  mkdirSync(dirname(p), { recursive: true }); writeFileSync(p, txt);
}
if (flag === '--check' && diff) process.exit(1);
console.log(flag === '--check' ? 'אין הבדל' : `נכתבו ${diff} קבצים`);
