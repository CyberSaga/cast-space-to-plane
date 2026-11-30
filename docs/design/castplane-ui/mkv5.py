import sys
V = {
 "1": dict(
  name="v5-1 冷靜", bg="#F3F4F1", desk="#EBEDE9", card="#FAFBF9", paper="#FFFFFF", ink="#3E4441", t2="#5E6561",
  soft="#DFE3DF", line="#838C87", tint="#E4E8E4", tinth="#DAE0DB", hover="#EFF1EE", solid="#4A524E", solidh="#58615C",
  lamp="#E2BE84", accent="#5F7088", warn="#9F6339", err="#A94F57", ring="#B79A7C", arrow="#7D8DA3",
  face_front="#EBEDE9", face_side="#DDE1DD", face_top="#FAFBF9",
  lead="一張描圖紙鋪在灰綠色的桌面上：底色是帶一點綠的冷灰，沒有任何偏移陰影，層次只靠背景深淺。暖色只留給燈黃一個小圓點，其餘只有一顆實心按鈕，其他控制項都收進淡色分段條。"),
 "2": dict(
  name="v5-2 暖色減噪", bg="#F8F5EF", desk="#F1ECE4", card="#FFFDF9", paper="#FFFFFF", ink="#4A4340", t2="#6E635D",
  soft="#DDD3C8", line="#9A8B7E", tint="#EEE6DB", tinth="#E6DCCF", hover="#F5EFE6", solid="#6B5D54", solidh="#7A6C62",
  lamp="#E2BE84", accent="#6F6699", warn="#A8562F", err="#B4474F", ring="#C2A07E", arrow="#8E8AA8",
  face_front="#F1ECE4", face_side="#E4D8CF", face_top="#FFFDF9",
  lead="保留 v4 的燕麥暖色，只做減噪：沒有偏移陰影，面板不描邊，層次只靠背景深淺。零散的小膠囊收成淡色分段條，整頁只剩一顆實心按鈕，警告與錯誤收成一行安靜的狀態列。"),
}
SW = [("頁面底","bg"),("書桌（凹槽）","desk"),("卡片","card"),("描圖紙","paper"),("墨色（字）","ink"),("次要文字","t2"),
 ("控制項描邊","line"),("髮線（極少用）","soft"),("分段軌道／淡色按鈕","tint"),("軌道懸停","tinth"),("懸停底","hover"),
 ("唯一實心按鈕","solid"),("實心懸停","solidh"),("燈黃（太陽與開啟點）","lamp"),("對焦框","accent"),
 ("警告（僅點與 2px 線）","warn"),("錯誤（僅點與 2px 線）","err"),("三維：圓環","ring"),("三維：箭頭","arrow")]

TEMPLATE = open("v5-template.html", encoding="utf-8").read()

def build(k):
    t = V[k]
    sw = "\n".join(f'      <div class="sw"><i style="background:{t[key]}"></i><div><b>{lab}</b><span>{t[key]}</span></div></div>' for lab, key in SW)
    root = f"""  --bg: {t['bg']};
  --desk: {t['desk']};
  --card: {t['card']};
  --paper: {t['paper']};
  --ink: {t['ink']};
  --text-2: {t['t2']};
  --soft-c: {t['soft']};
  --line-c: {t['line']};
  --tint: {t['tint']};
  --tint-hover: {t['tinth']};
  --hover: {t['hover']};
  --solid: {t['solid']};
  --solid-hover: {t['solidh']};
  --lamp: {t['lamp']};
  --accent: {t['accent']};
  --warn: {t['warn']};
  --err: {t['err']};"""
    out = TEMPLATE.replace("@@ROOT@@", root).replace("@@SWATCHES@@", sw)
    for key, val in t.items():
        out = out.replace("@@" + key.upper() + "@@", val)
    assert "@@" not in out, [l for l in out.splitlines() if "@@" in l][:3]
    open(f"castplane-design-demo-v5-{k}.html", "w", encoding="utf-8").write(out)
for k in V: build(k)
