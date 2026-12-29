# Strength PWA

## v1.16.0

- 在「今天」先選身體狀態。綠燈依同模式、同動作最近完整且未回報太難的紀錄帶入重量與次數，保留原本組數和試重門檻。可改回原課表，或在每個可調動作開始前手動設定及還原。正常日預估 40–50 分鐘，實際時長取決於休息、換重與操作。
- 黃燈不主動加量。橘燈正式動作各減一組，至少一組，三分鐘以上的正式計時動作減半，直接收操不補時。紅燈當天休息，不算完訓。
- 3 分鐘肩頸練習完整結束才累計，依本機日期分日。第一週每天一次，之後每天一至兩次。
- 側躺肩外旋沿用圖示及計時，前次舒服完成再手動升級。每側徒手 1×10、2×10，再用 0.5 kg 水瓶 1×10、2×10、2×11、2×12。換側 5 秒，組休 45 秒。
- 四週回顧可記體重、力量、肩頸不適及體態，同日更新一筆。以首次開啟或最後填寫日計算 28 天，在今日頁提醒。回顧、肩頸次數與外旋偏好僅存本機，不包含在雲端同步內。
- 測試使用 Node.js 和 jsdom 26，執行 `node test.cjs`。

## 原課表

v1.15.0 在暖身與恢復日加入下巴回收、仰躺微點頭、坐姿胸椎伸展、靠牆滑手和側躺肩關節外旋。每個動作都有圖示、分步教學及節奏倒數。啞鈴課表試算含組休、切換、換重及補時約 44 分 40 秒至 48 分 51 秒，實際時間依個人進度而異。

今日頁可獨立開始 3 分鐘肩頸體態練習，依序自動切換下巴回收 40 秒、肩膀繞環 30 秒、靠牆滑手 40 秒、靠牆胸肌伸展左右各 20 秒、腹式呼吸 30 秒。離開會暫停，同頁可續練，重新載入會重設。練習不計入重訓時長及進度。

延續既有 A/B 完成順序與訓練紀錄。正式期各動作獨立判斷，連續兩次達標後，深蹲一支 5.5 kg、地板臥推每手 4 kg 各做 3 × 8，硬舉每手 3 kg 做 2 × 10。重量只計槓片。回饋「剛好」時可勾選姿勢穩定且仍能做 3 下。週一完成 B 後，週二可以在第一個暖身動作選配反向飛鳥，週日可休息。

太輕加次數，連續兩次相同重量與次數在上限仍太輕才推薦下一級。連續三次剛好可增加次數，有挑戰則維持。水瓶為 0.5、0.75、1 kg。提踵依序為雙腳 15、20 下，頂端停 1 秒 15 下，扶牆單腳每側 8、10、12 下。下次訓練可套用建議。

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
