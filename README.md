# WalletWail（錢包哭哭庫）

仿 Steam 的購物模擬遊戲，純前端靜態網站。玩家在遊戲內日曆中逛商城、等特賣、買遊戲，用價格歷史判斷買不買，局終結算統計與成就。所有遊戲資料皆為虛構。重整頁面會回到開局畫面（不使用任何瀏覽器儲存）。

線上網址格式：`https://<帳號>.github.io/WalletWail/`

## 需求

- Node.js 20（20.19 以上）與 npm

## 常用指令

```bash
npm ci               # 安裝套件
npm run dev          # 開發伺服器
npm run build        # 型別檢查並打包到 dist/
npm run preview      # 預覽打包結果
npm run validate     # 檢查資料檔
npm run check:all    # 執行 validate 與全部檢查
```

## 資料檔

資料放在 `public/data/`，執行時才讀取，改資料不需要改程式。

### games.tsv

一列一款遊戲，第一列是欄名，共 20 欄，順序固定：

| 欄位 | 說明 |
| --- | --- |
| id | 唯一代號，例如 g001 |
| name | 遊戲名稱 |
| tagline | 一句話標語 |
| description | 介紹文字 |
| tags | 以 `\|` 分隔；不在 meta.tags 的標籤會丟棄 |
| tier | A–E（A 最高） |
| basePrice | 原價（新台幣） |
| playHours | 遊玩時數 |
| developer | 開發商 |
| releaseDate | 發售日，YYYY-MM-DD 或 YYYY/M/D |
| ratingPercent | 好評百分比 |
| reviewCount | 評價數 |
| saleBehavior | rare / normal / frequent / event_only |
| motif | 封面構圖，meta.motifs 的代號 |
| color1、color2、color3 | 封面三色 |
| style | normal / janky（故意醜的封面） |
| entryType | original / sequel / spinoff |
| prevId | 前作 id，無前作留空 |

用 Excel 編輯後，另存新檔類型選「Unicode 文字 (*.txt)」，再把檔名改為 `games.tsv` 覆蓋原檔。UTF-16 LE 與 UTF-8 都能讀；分隔字元（Tab 或逗號）會自動偵測。

### meta.json

| 區塊 | 用途 |
| --- | --- |
| tags、tiers、motifs | 標籤、級別、封面構圖的代號與中文名 |
| saleBehaviors | 各打折習性的週特賣機率與節日參與率 |
| discountCap、saleDepth | 折扣上限分布與特賣深度 |
| prehistoryGuarantee | 指定級別在預歷史內的保證特賣 |
| flashDeal | 每日閃購 |
| pricing | 折扣級距、特賣天數、骨折門檻、閃購權重、起始日範圍 |
| sequelBoost、newRelease | 續作帶動前作特賣、新作不打折期與展示期 |
| preHistoryDays、events | 預歷史天數與節日日曆 |
| ratingLevels、ratingUnratedBelowReviews | 評價等級門檻 |
| refund | 退款天數與次數限制 |
| modes、runLength | 開局模式金額與局長選項 |
| dailyRecommendCount | 每日推薦款數 |
| achievements | 成就等級名、計算常數、各路線門檻 |

## 如何新增遊戲

1. 在 `games.tsv` 加一列，20 欄依序填好，id 不可重複。
2. tags 與 motif 使用 meta.json 已有的代號。
3. 續作或外傳設定 entryType，prevId 填前作 id。
4. 執行 `npm run validate`，確認沒有 ERROR。

## 如何調整特賣手感

| meta 欄位 | 影響 |
| --- | --- |
| saleBehaviors.*.weeklySaleChance | 平日特賣頻率 |
| saleBehaviors.*.eventParticipation、events[].participation | 節日參與率（兩者相乘） |
| events[].start / end / scale / themeTags | 節日檔期、規模與主題限定 |
| events[].nearCapChance | 節日折扣接近上限的機率 |
| discountCap.buckets、weightsByTier | 每款遊戲能打到多深 |
| saleDepth.minDiscount | 最淺折扣 |
| saleDepth.skewExponent | 越大折扣越偏淺 |
| saleDepth.nearCapRange、weekdayNearCapChance | 平日出現深折扣的機率與範圍 |
| flashDeal.perDay、nearCapRange、excludeBehaviors | 每日閃購數量、深度與排除對象 |
| pricing.flashWeights | 閃購偏向高上限的程度 |
| pricing.weeklySaleDays、guaranteeSaleDays、discountStep | 特賣長度與折扣級距 |
| prehistoryGuarantee | A、B 級至少出現的深折扣 |
| sequelBoost | 續作發售後前作的特賣加成 |
| newRelease.noDiscountDays | 新作多久後才打折 |

## 檢查指令

| 指令 | 用途 |
| --- | --- |
| `npm run validate` | 資料檔欄位、範圍與關聯 |
| `npm run check:engine` | 價格引擎與節日日曆 |
| `npm run check:game` | 錢包、購買、退款、結算狀態 |
| `npm run check:store` | 商城首頁、搜尋與篩選 |
| `npm run check:cover` | SVG 封面差異與大小 |
| `npm run check:lists` | 購物車、遊戲庫、願望單 |
| `npm run check:ui` | 禁用原生對話框 |
| `npm run check:history` | 價格歷史與圖表計算 |
| `npm run check:stats` | 統計頁與帳號價值 |
| `npm run check:achievements` | 成就 |
| `npm run check:bone` | 骨折列表與到期摘要 |
| `npm run check:settle` | 結算與同種子重玩 |
| `npm run check:contrast` | 主題色的 WCAG 對比 |
| `npm run check:all` | 依序執行以上全部 |

## 部署

- 推送（合併）到 `main` 後，GitHub Actions（`deploy.yml`）自動打包並部署到 GitHub Pages。
- 對 `main` 開 PR 時，`ci.yml` 會執行 `npm run check:all` 與 `npm run build`。
