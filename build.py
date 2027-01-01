"""src/app.html (chép nguyên từ trang trên claude.ai) + src/extra.js -> index.html

App có bản mới: thay src/app.html, chạy `python build.py`. Nếu app đổi chỗ nào
mà bản web dựa vào, script dừng và nói rõ chỗ đó, không tạo ra trang hỏng.
"""
import hashlib, pathlib, re
ROOT = pathlib.Path(__file__).parent
URL = "https://maisonhai3.github.io/sau-khai-cuoc/"
s = (ROOT / "src/app.html").read_text(encoding="utf-8")

def swap(old, new):
    global s
    if s.count(old) != 1:
        raise SystemExit(f"Không khớp ({s.count(old)} chỗ): {old[:80]}")
    s = s.replace(old, new)

count = lambda name: len(re.findall(r'"tech":\{"no"', s))
lessons, mates = len(re.findall(r'"tech":\{"no"', s)), len(re.findall(r'"k":"\w+Mate?"|"k":"\w+","n":\[', s.split("const MATES=")[1].split("\n")[0]))
desc = f"Khai cuộc xong rồi, đi gì nữa? Học {lessons} kỹ thuật thế trận và {mates} mẫu chiếu hết trên bàn cờ 3D, mỗi ngày một thế cờ mới. Có giọng đọc tiếng Việt. Miễn phí, không cần đăng ký."

swap("<title>Chess Opening</title>", f'''<title>Sau Khai Cuộc: học thế trận và chiếu hết cờ vua</title>
<meta name="description" content="{desc}">
<link rel="canonical" href="{URL}">
<link rel="icon" href="icon.png">
<link rel="apple-touch-icon" href="icon.png">
<link rel="manifest" href="manifest.webmanifest">
<meta name="theme-color" content="#000000">
<meta property="og:type" content="website">
<meta property="og:locale" content="vi_VN">
<meta property="og:title" content="Sau Khai Cuộc">
<meta property="og:description" content="{desc}">
<meta property="og:url" content="{URL}">
<meta property="og:image" content="{URL}og.png">''')
s, n = re.subn(r'<meta name="claude:search"[^>]*>\n', "", s); assert n == 1
swap('<link rel="artifact-thumbnail" href="thumb.jpg">\n', "")
swap("https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js", "vendor/three-r128.min.js")
swap("const keepMates=()=>{", "const keepMates=()=>{const id=curM().id;setTimeout(()=>dispatchEvent(new CustomEvent('skc:solved',{detail:id})));")
swap("const keepDone=()=>{", "const keepDone=()=>{const id=LESSONS[lesson].k;setTimeout(()=>dispatchEvent(new CustomEvent('skc:solved',{detail:id})));")
at = s.rindex("}\n</script>")
s = s[:at] + """window.__app={game,L,P2,LESSONS,MATES,ALLM,
 openMate(i,j){if(busy)return false;drill=false;mp=i;mz=j;mode==='mate'?enterMate(i,j):setMode('mate');return true},
 openLesson(i,g){if(busy)return false;lesson=i;if(mode!=='pos')setMode('pos');if(g||LESSONS[i].gi!==g)enterLesson(i,false,g);return true}};
""" + s[at:]
at = s.rindex("</body>")
extra = (ROOT / "src/extra.js").read_text(encoding="utf-8")
tag = hashlib.sha256(extra.encode()).hexdigest()[:8]      # đổi mã thì đổi địa chỉ, trình duyệt không dùng bản cũ đã lưu
s = s[:at] + f'<script src="extra.js?v={tag}"></script>\n' + s[at:]
(ROOT / "index.html").write_text(s, encoding="utf-8")
(ROOT / "extra.js").write_text((ROOT / "src/extra.js").read_text(encoding="utf-8"), encoding="utf-8")
print(f"{lessons} kỹ thuật, {mates} mẫu chiếu hết")
