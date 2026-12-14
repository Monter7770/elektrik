# -*- coding: utf-8 -*-
"""build_pages.py — генерирует SEO-страницы под запросы из content/pages.json.

Каждая страница: свой H1, цена, состав работ, этапы, FAQ, форма в Telegram,
перелинковка на остальные услуги и на главную, Schema.org (Service + FAQPage).

    python build_pages.py
"""
import json
import os
import re

HERE = os.path.dirname(os.path.abspath(__file__))
CFG = json.load(open(os.path.join(HERE, "content", "pages.json"), encoding="utf-8"))

BASE_URL = "https://monter7770.github.io/elektrik"   # поменять на https://volt42.ru после домена
TG_PHONE = CFG["phone_link"]
PHONE_DISP = CFG["phone_display"]

CSS = """
:root{--bg:#050912;--panel:#0b1528;--line:rgba(0,240,255,.18);--text:#e8f0fb;--muted:#8fa6c2;--cyan:#00f0ff;--amber:#ffb800;--green:#00ff9d}
*{box-sizing:border-box;margin:0;padding:0}
body{background:var(--bg);color:var(--text);font-family:'Manrope',system-ui,-apple-system,'Segoe UI',sans-serif;line-height:1.6;font-size:17px}
a{color:var(--cyan);text-decoration:none}
.container{max-width:960px;margin:0 auto;padding:0 20px}
header{border-bottom:1px solid var(--line);padding:18px 0;position:sticky;top:0;background:rgba(5,9,18,.92);backdrop-filter:blur(8px);z-index:10}
.hdr{display:flex;justify-content:space-between;align-items:center;gap:16px;flex-wrap:wrap}
.logo{display:flex;align-items:center;gap:10px;color:var(--text);font-weight:800;letter-spacing:.06em}
.logo b{color:var(--cyan)}
.logo small{display:block;color:var(--muted);font-size:11px;letter-spacing:.14em;font-weight:600}
.phone{font-weight:700;color:var(--text);white-space:nowrap}
h1{font-size:clamp(28px,4.6vw,44px);line-height:1.15;margin:38px 0 14px;letter-spacing:-.02em}
.lead{color:var(--muted);font-size:19px;max-width:760px;margin-bottom:26px}
.card{background:linear-gradient(180deg,#0b1528,#070d18);border:1px solid var(--line);border-radius:14px;padding:22px;margin:18px 0}
.card h2{font-size:22px;margin-bottom:14px}
table{width:100%;border-collapse:collapse}
td{padding:11px 0;border-bottom:1px solid rgba(255,255,255,.07);vertical-align:top}
td:last-child{text-align:right;white-space:nowrap;color:var(--green);font-weight:700}
ul{list-style:none}
ul li{padding:7px 0 7px 26px;position:relative;color:#c9d6e6}
ul li:before{content:"▸";position:absolute;left:4px;color:var(--cyan)}
.steps{counter-reset:s}
.steps li{counter-increment:s;padding-left:44px;margin-bottom:14px}
.steps li:before{content:counter(s,decimal-leading-zero);left:0;color:var(--amber);font-weight:700;font-size:14px;top:6px}
details{border-bottom:1px solid rgba(255,255,255,.07);padding:12px 0}
summary{cursor:pointer;font-weight:600;color:var(--text)}
details p{color:var(--muted);padding-top:8px}
.note{color:var(--muted);font-size:14px;margin-top:10px}
.btn{display:inline-block;background:linear-gradient(90deg,#00f0ff,#00ff9d);color:#04121a;font-weight:800;padding:14px 26px;border-radius:10px;border:none;cursor:pointer;font-size:16px}
form{display:grid;gap:10px;max-width:420px}
input{background:#0e1a2e;border:1px solid var(--line);border-radius:9px;padding:13px 14px;color:var(--text);font-size:16px}
.links{display:flex;flex-wrap:wrap;gap:10px;margin-top:8px}
.links a{border:1px solid var(--line);border-radius:999px;padding:9px 16px;font-size:15px;color:#c9d6e6}
footer{border-top:1px solid var(--line);margin-top:50px;padding:26px 0 50px;color:var(--muted);font-size:14px}
.crumb{color:var(--muted);font-size:14px;margin-top:18px}
.crumb a{color:var(--muted)}
"""

JS = """
function sendLead(e){
  e.preventDefault();
  var f=e.target, name=f.name.value.trim(), phone=f.phone.value.trim();
  if(!name||phone.replace(/\\D/g,'').length<10){alert('Укажите имя и телефон');return;}
  var text='Заявка с сайта: '+document.title+'\\nИмя: '+name+'\\nТелефон: '+phone;
  window.open('https://t.me/+%s?text='+encodeURIComponent(text),'_blank','noopener');
  f.reset();
  document.getElementById('ok').style.display='block';
}
""" % TG_PHONE[1:]


def esc(s):
    return (s.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;"))


def render(page, all_pages, index):
    others = [p for p in all_pages if p["slug"] != page["slug"]]
    link_html = "".join(
        f'<a href="../{p["slug"]}/">{esc(p["h1"])}</a>' for p in others
    )
    rows = "".join(
        f"<tr><td>{esc(name)}</td><td>{esc(val)}</td></tr>" for name, val in page["price"]
    )
    inc = "".join(f"<li>{esc(x)}</li>" for x in page["includes"])
    steps = "".join(
        f"<li><strong>{esc(t)}</strong><br><span style=\"color:#8fa6c2\">{esc(d)}</span></li>"
        for t, d in page["steps"]
    )
    faq_html = "".join(
        f"<details><summary>{esc(q)}</summary><p>{esc(a)}</p></details>" for q, a in page["faq"]
    )

    service_ld = {
        "@context": "https://schema.org",
        "@type": "Service",
        "serviceType": page["h1"],
        "name": page["h1"],
        "provider": {"@type": "Electrician", "name": CFG["brand"],
                      "telephone": "+7-995-699-24-02",
                      "areaServed": {"@type": "City", "name": CFG["city"]}},
        "areaServed": {"@type": "City", "name": CFG["city"]},
        "url": f'{BASE_URL}/{page["slug"]}/',
    }
    faq_ld = {
        "@context": "https://schema.org",
        "@type": "FAQPage",
        "mainEntity": [
            {"@type": "Question", "name": q,
             "acceptedAnswer": {"@type": "Answer", "text": a}} for q, a in page["faq"]
        ],
    }
    crumb_ld = {
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        "itemListElement": [
            {"@type": "ListItem", "position": 1, "name": "Главная", "item": BASE_URL + "/"},
            {"@type": "ListItem", "position": 2, "name": page["h1"],
             "item": f'{BASE_URL}/{page["slug"]}/'},
        ],
    }

    return f"""<!DOCTYPE html>
<html lang="ru">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>{esc(page["title"])}</title>
<meta name="description" content="{esc(page["lead"][:180])}">
<link rel="canonical" href="{BASE_URL}/{page["slug"]}/">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Manrope:wght@400;600;800&display=swap" rel="stylesheet">
<style>{CSS}</style>
<script type="application/ld+json">{json.dumps(service_ld, ensure_ascii=False)}</script>
<script type="application/ld+json">{json.dumps(faq_ld, ensure_ascii=False)}</script>
<script type="application/ld+json">{json.dumps(crumb_ld, ensure_ascii=False)}</script>
</head>
<body>
<header><div class="container hdr">
  <a class="logo" href="../"><span style="font-size:22px">⚡</span><span><b>{esc(CFG["brand"]).upper()}</b><small>ЭЛЕКТРОМОНТАЖ · {esc(CFG["city"]).upper()}</small></span></a>
  <a class="phone" href="tel:{TG_PHONE}">{PHONE_DISP}</a>
</div></header>

<main class="container">
  <div class="crumb"><a href="../">Главная</a> / {esc(page["h1"])}</div>
  <h1>{esc(page["h1"])}</h1>
  <p class="lead">{esc(page["lead"])}</p>

  <div class="card">
    <h2>Стоимость</h2>
    <table>{rows}</table>
    <p class="note">{esc(page["price_note"])}</p>
  </div>

  <div class="card">
    <h2>Что входит в работу</h2>
    <ul>{inc}</ul>
  </div>

  <div class="card">
    <h2>Как проходит работа</h2>
    <ul class="steps" style="list-style:none">{steps}</ul>
  </div>

  <div class="card">
    <h2>Частые вопросы</h2>
    {faq_html}
  </div>

  <div class="card">
    <h2>Оставить заявку</h2>
    <form onsubmit="sendLead(event)">
      <input name="name" placeholder="Как к вам обращаться" required>
      <input name="phone" type="tel" placeholder="Телефон" required>
      <button class="btn" type="submit">Отправить в Telegram</button>
      <div id="ok" style="display:none;color:#00ff9d">Открыли Telegram — нажмите «Отправить», и заявка дойдёт до мастера.</div>
    </form>
    <p class="note">Или позвоните: <a href="tel:{TG_PHONE}">{PHONE_DISP}</a></p>
  </div>

  <div class="card">
    <h2>Другие услуги</h2>
    <div class="links"><a href="../">Электрик в Кемерово</a>{link_html}</div>
  </div>
</main>

<footer><div class="container">
  {esc(CFG["brand"])} · {esc(CFG["city"])} · работы по ПУЭ-7 · гарантия 5 лет<br>
  <a href="tel:{TG_PHONE}">{PHONE_DISP}</a>
</footer>
<script>{JS}</script>
</body>
</html>
"""


def main():
    pages = CFG["pages"]
    for i, p in enumerate(pages):
        d = os.path.join(HERE, p["slug"])
        os.makedirs(d, exist_ok=True)
        html = render(p, pages, i)
        open(os.path.join(d, "index.html"), "w", encoding="utf-8").write(html)
        print("собрана", p["slug"])

    urls = [f"{BASE_URL}/"] + [f'{BASE_URL}/{p["slug"]}/' for p in pages]
    sitemap = ['<?xml version="1.0" encoding="UTF-8"?>',
               '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">']
    for u in urls:
        sitemap.append(f"  <url><loc>{u}</loc><changefreq>weekly</changefreq><priority>0.8</priority></url>")
    sitemap.append("</urlset>")
    open(os.path.join(HERE, "sitemap.xml"), "w", encoding="utf-8").write("\n".join(sitemap))

    open(os.path.join(HERE, "robots.txt"), "w", encoding="utf-8").write(
        "User-agent: *\nAllow: /\nSitemap: " + BASE_URL + "/sitemap.xml\n")
    print("sitemap.xml и robots.txt обновлены")


if __name__ == "__main__":
    main()
