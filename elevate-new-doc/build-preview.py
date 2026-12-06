# Render 01-project-elevate.md to 01-project-elevate.html, with the logo embedded, for previewing.
import base64, html, re, pathlib
d = pathlib.Path(__file__).parent
md = (d / '01-project-elevate.md').read_text()
logo = base64.b64encode((d / 'project-elevate-logo.png').read_bytes()).decode()
def inline(s):
    s = html.escape(s)
    s = re.sub(r'\*\*\*(.+?)\*\*\*', r'<strong><em class="p">\1</em></strong>', s)
    s = re.sub(r'\*\*(.+?)\*\*', r'<strong>\1</strong>', s)
    return re.sub(r'\*(.+?)\*', r'<em>\1</em>', s)
out, lines, i = [], md.split('\n'), 0
while i < len(lines):
    l = lines[i]
    if l.startswith('!['):
        alt, src = re.match(r'!\[(.*?)\]\((.*?)\)', l).groups()
        data = base64.b64encode((d / src).read_bytes()).decode()
        cls = 'logo' if 'logo' in src else 'figure'
        out.append(f'<img class="{cls}" src="data:image/png;base64,{data}" alt="{html.escape(alt)}">')
    elif l.startswith('### '): out.append(f'<h3>{inline(l[4:])}</h3>')
    elif l.startswith('## '): out.append(f'<h2>{inline(l[3:])}</h2>')
    elif l.strip().startswith('<!--') and l.strip().endswith('-->'):
        pass
    elif l.startswith('|'):
        rows = []
        while i < len(lines) and lines[i].startswith('|'):
            rows.append([c.strip() for c in lines[i].strip().strip('|').split('|')]); i += 1
        t = '<table><thead><tr>' + ''.join(f'<th>{inline(c)}</th>' for c in rows[0]) + '</tr></thead><tbody>'
        t += ''.join('<tr>' + ''.join(f'<td>{inline(c)}</td>' for c in r) + '</tr>' for r in rows[2:]) + '</tbody></table>'
        out.append('<div class="tbl">' + t + '</div>'); continue
    elif l.strip():
        para = [l]
        while i + 1 < len(lines) and lines[i + 1].strip() and not re.match(r'^(#|\||!\[)', lines[i + 1]):
            i += 1; para.append(lines[i])
        out.append('<p>' + '<br>'.join((f'<span class="personas">{inline(p)}</span>' if p.startswith('*First roll-out personas:*') else inline(p)) for p in para) + '</p>')
    i += 1
css = """body{margin:0;background:#f6f7f9;color:#1b2430;font:16px/1.6 system-ui,-apple-system,Segoe UI,Roboto,sans-serif}
main{max-width:860px;margin:0 auto;padding:24px 16px 64px;background:#fff;min-height:100vh}
.logo{display:block;width:100%;max-width:520px;margin:0 auto 12px}
.figure{display:block;width:100%;margin:0 auto 24px}
h2{color:#0b2d55;border-bottom:2px solid #0e7c86;padding-bottom:4px;margin-top:36px}
h3{color:#0b2d55;margin:20px 0 4px}
strong{color:#0b2d55}
em{color:#0e7c86;font-style:normal;font-weight:600}
em.p{color:#0b2d55;font-style:italic;font-weight:700}
.personas{font-size:calc(1em - 2pt)}
table{border-collapse:collapse;width:100%;font-size:14px;margin:12px 0}
th{background:#0b2d55;color:#fff;text-align:left;padding:8px}
td{border-bottom:1px solid #dde3ea;padding:8px;vertical-align:top}
.tbl{overflow-x:auto}table{min-width:560px}td:first-child{font-weight:700;color:#0b2d55;white-space:nowrap}"""
(d / '01-project-elevate.html').write_text(f'<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Project Elevate</title><style>{css}</style></head><body><main>{"".join(out)}</main></body></html>')
print('ok')
