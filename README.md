# Strength PWA

v1.11.0 每週一、四、六依完成紀錄交替 Full Body A/B，週二手臂核心，週三核心穩定，週五輕度核心伸展，週日全身活動度。跑步自行安排。

週二兩種安排均在靠牆天使之後加入站姿扶牆肩胛推撐、扶牆胸椎伸展，各 2 組，每組 45 秒，組間休息 30 秒。進行中的舊版週二沿用原順序。

收操前用全程已計秒數與收操動作的秒數、組數及左右側數推算缺口。預計不足 44 分鐘時顯示可略過的補時卡，按開始後每 60 秒輪替左右併步、交替腳跟點地與原地踏步，末段不足 15 秒時併到上一段，剛好 15 秒保留獨立一段，整段補時不足 15 秒則照原秒數完成。暫停會同步暫停全程。補時只記錄實際計時的秒數，不參與加重。若離開未暫停，全程會繼續計算。版本 1.9 的訓練進度鍵沿用，以免重啟適應期。

每日依序進行暖身、正式訓練、收操。計時動作倒數，每側動作中途提示換側，次數動作提供碼表。全程時間含休息，離開前可手動暫停。完成一組請勾選，暖身、伸展及收操免填重量回饋。

以每 3 次完成的新版主訓練作為一週。前 3 次輔助動作減量並補 4 分鐘踏步，前 6 次保留重量與次數（太重可降），第 7–9 次可加次數，第 10 次起恢復原有加重規則。週一完成 B 時，隔天改以 4 分鐘踏步及 2 分鐘肩部活動取代手臂負重。已勾選的舊版訓練沿用舊課表至當次結束。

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
