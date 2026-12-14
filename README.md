# 數學遊戲（高中課程）

每週上課用的手機闖關遊戲。學生掃入口頁的 QR code，就能看到每一週的遊戲。

## 網址

| 用途 | 網址 |
|---|---|
| 入口頁（每週遊戲列表） | https://tyz0516.github.io/MATH-game/ |
| 12/16 捷運路網（學生） | https://tyz0516.github.io/MATH-game/metro/ |
| 捷運路網・示範版（投影） | https://tyz0516.github.io/MATH-game/metro/?teach |
| **捷運路網・老師後台** | **https://tyz0516.github.io/MATH-game/metro/admin.html** |

> 網站由 GitHub Pages 從 `main` 分支發布（Settings → Pages → Branch: `main`、資料夾 `/ (root)`）。推送後約 1–2 分鐘更新，瀏覽器按 **Ctrl + F5** 強制重新整理。
> 網址印在學習單上之後，資料夾名稱就不要再改。

## 結構

```
index.html        入口頁：LESSONS 陣列每週新增一筆（最新的放最上面）
config.js         Firebase 連線設定（math-after-class，各課共用）
metro/            12/16 捷運路網：平行與垂直線方程式
  index.html      學生頁（?teach 示範版、?demo 不連線的示範模式）
  admin.html      老師後台
  core.js         數學、出題、判定、作答介面、流程、存檔、示範版逐步解法
  metro.js        畫面、動畫、主畫面小地圖
  style.css       樣式
```

之後每一課開一個新資料夾。前測與 12/9 弓箭手留在 `math-test` repo（學習單已印 QR code，不搬）。

## 捷運路網（metro/）

坐標 −7～7，藍線 L 一律給一般式。

| 關卡 | 內容 |
|---|---|
| 1 路線方向（5 題） | 由一般式求 m = −a/b，選出平行／垂直的斜率（含水平線、鉛直線） |
| 2 並行路線（4 題） | ① 設新路線 ax + by + k = 0（填 a、b）② 代入車站求 k |
| 3 轉乘路線（4 題） | 同上，垂直；交會處出現轉乘站 |
| 4 環狀線（3 條） | 給 A、B 站，寫過 A、B 垂直 AB 與過 P 平行 AB 的點斜式，圍成矩形 |

- 錯誤提示：垂直寫成平行、係數對調沒變號、k 移項沒變號、點的正負號等。
- 主畫面小地圖：每完成一關多一條通車路線（列車行駛）；全對時車站變金色。
- 學生輸入 5 碼班級座號＋姓名進站（匿名登入），進度存在 Firebase 的 `metro/players/{uid}`（綁這支手機的瀏覽器；換手機會從頭開始）。
- 示範版 `?teach`：大字、可任意切換關卡、換一題，「開始示範 → 下一步」逐步顯示解法，「把答案填進去」再按通車；不存資料。
- 示範模式 `?demo`：不連 Firebase，進度存在這支手機（localStorage `metro-pp-v1`），可清除進度。
- 老師後台：各關通車人數、一次通車率、每位學生關卡（★ 全對）、答對 / 作答、最常犯的兩種錯、超過 3 分鐘沒動作標示；全班錯誤類型長條圖；匯出 CSV、清空紀錄。

## Firebase

沿用 `math-after-class` 專案，每個遊戲用自己的資料路徑。安全規則要有 `metro` 區塊（和 `tests`、`practice`、`archer` 同一層，放在 `rules` 裡面）：

```
metro/players/{uid}
  profile: { seat, name }
  done: [4 關是否通車]   full: [4 關是否全對]   cur: 目前關卡
  built: 累計答對條數   tries / ok: 作答 / 答對次數
  err: { v2p, p2v, swap, sign, hv, k, calc, pt, other }  各錯誤類型次數
  at: 最後動作時間
```

錯誤類型：v2p 垂直寫成平行、p2v 平行寫成垂直、swap 對調（取倒數）後沒變號、sign 只變號沒對調、hv 水平線鉛直線搞混、k k 移項沒變號、calc 代入計算錯、pt 點的正負號（環狀線）。
