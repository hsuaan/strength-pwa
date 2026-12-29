# Strength PWA

v1.13.0 延續 1.12 的訓練進度與進行中課表。啞鈴模式前三次 A/B 適應，之後 A 試重 5.5 → 4 → 3 → 2.5 kg，B 用 4 → 3 → 2.5 kg。週二屈膝側平板分側計時，週日可休息。難度回饋立即預覽下次建議，完成整堂後存入紀錄，下次開始該動作前可套用。重量不含握桿。

正式訓練後預留收操時間，預計距 44 分鐘還差至少 15 秒才提供可跳過的輕鬆補時。開始前若不足 15 秒，直接收操。每段 60 秒，不足 15 秒的尾段併入上一段。全程時間包含休息，暫離時可手動暫停。

測試可在專案根目錄執行 `npm install --no-save --package-lock=false jsdom@26` 和 `node test.cjs`。

訓練資料保留於瀏覽器，登入後可同步至 Supabase，
不會寫進 GitHub repository。

## 部署到 GitHub Pages

1. 建立一個 GitHub repository。
2. 把這個資料夾內的檔案全部放到 repository 根目錄。
3. GitHub → Settings → Pages。
4. Source 選 Deploy from a branch，選 `main` 與 `/ (root)`。
5. 等 Pages 產生固定 HTTPS 網址後，用手機開啟。
6. 第一次使用，在「紀錄 → 匯入舊版備份」貼上你的私人初始化 JSON。
7. 私人初始化 JSON **不要 commit 到 GitHub**。

## 手機安裝

- iPhone / Safari：分享 → 加入主畫面。
- Android / Chrome：選單 → 安裝應用程式；支援時 App 右上角也會顯示「安裝」。

## 日常使用

1. App 內完成訓練並選「太輕 / 剛好 / 太重」。
2. 完成後按「回報 / 分享今天摘要」，用系統分享選單傳到 ChatGPT，或複製後貼到原對話。
3. ChatGPT 依紀錄調整後，會提供 `strength_coach_update` JSON。
4. App → 紀錄 →「貼上教練更新碼」→ 貼上 → 套用。
5. 這類課表調整 **不用更新 GitHub**。

只有 App UI、功能、bug 修正或離線程式碼變更時，才需要更新 GitHub。

## 教練更新碼格式

```json
{
  "type": "strength_coach_update",
  "schema": 1,
  "issuedAt": "2026-01-01T12:00:00+08:00",
  "note": "範例",
  "updates": {
    "progress": {
      "bw_squat": {"target": 12, "levelIndex": 0, "sets": 2}
    },
    "settings": {
      "cardioLevel": 0
    }
  }
}
```

教練更新只合併到後續課表，不會改寫歷史紀錄。


## Cloud sync — PWA 1.1

This build uses Supabase Email/Password Auth and stores each signed-in user's full app state in
`public.strength_state`. Row Level Security restricts each account to its own row.

LocalStorage remains the offline source. Changes sync automatically when online.
