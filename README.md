# WalletWail（錢包哭哭庫）

一款仿 Steam 商城的購物模擬小遊戲：你有一筆錢、一段日子，在遊戲內的日曆裡逛商城、等特賣、決定買不買。局終結算你省了多少、踩了哪些坑，順便解成就。

**[立即遊玩 → chp851125.github.io/WalletWail](https://chp851125.github.io/WalletWail/)**

所有遊戲、廠商與評價皆為虛構。純前端靜態網站，沒有後端與資料庫，重整頁面就回到開局畫面。

## 怎麼玩

1. **開局**：選模式（無限金錢、自訂金額、系統預設 NT$10,000、限購 N 款）與天數，可輸入種子（`WAIL-XXXX`）重現同一局。
2. **逛商城**：首頁有特賣輪播、每日閃購、每日推薦、新品與熱門；也能搜尋、用標籤與價格篩選，或直接看「骨折」列表。
3. **看價格歷史**：每款遊戲都有 SteamDB 風格的價格走勢與史低紀錄，判斷現在是不是好時機。
4. **買或不買**：加進購物車結帳；買錯了，3 天內可無條件全額退款。想等特賣就加願望單。
5. **按「下一天」**：日期前進，特賣、節日與閃購隨之變動。快捷鍵 → 或 Space。
6. **結算**：天數到時結算，看總花費、省下多少、史低命中率、帳號價值與成就。

## 特色

- **三百多款虛構遊戲**，各有自己的口吻與自繪 SVG 封面（3A 大作各有專屬主視覺，其餘 19 種畫風：剪紙、浮世繪、像素、刺繡、霓虹……也有故意醜的）。
- **完整價格系統**：每局由種子決定折扣上限、特賣與節日檔期，另有一年預歷史供查史低。
- **遊戲庫與統計**：比較購買價、現價與史低，提示「早買賺到」或「晚買更划算」。
- **成就系統**：收藏家、史低獵人、骨折收藏家、後悔藥、盤子……每條路線銅銀金。
- **不存任何東西**：不使用 localStorage、cookie 等，同種子可重玩。

## 技術

Vite、React、TypeScript（strict）、純 CSS。執行期只用 react 與 react-dom；路由為 hash、狀態用 useReducer + Context；隨機一律用種子 PRNG；部署於 GitHub Pages。

---

# 開發者指南

## 需求與指令

- Node.js 20（20.19 以上）與 npm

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
| description | 介紹文字，換行寫成 `\n` |
| tags | 以 `\|` 分隔；不在 meta.tags 的標籤會丟棄 |
| tier | A–E（A 最高） |
| basePrice | 原價（新台幣） |
| playHours | 遊玩時數 |
| developer | 開發商 |
| releaseDate | 發售日，YYYY-MM-DD 或 YYYY/M/D |
| ratingPercent | 好評百分比 |
| reviewCount | 評價數 |
| saleBehavior | rare / normal / frequent / event_only |
| motif | 封面畫面，格式為 `背景/構圖/物件+物件`，例如 `under/offset/helmet+chest`；A 級改填 `scene/場景代號` |
| color1、color2、color3 | 封面三色 |
| style | 封面畫風，meta.coverStyles 的代號（janky 為故意醜的封面，epic 為 A 級專用） |
| entryType | original / sequel / spinoff |
| prevId | 前作 id，無前作留空 |

用 Excel 編輯後，另存新檔類型選「Unicode 文字 (*.txt)」，再把檔名改為 `games.tsv` 覆蓋原檔。UTF-16 LE 與 UTF-8 都能讀；分隔字元（Tab 或逗號）會自動偵測。

### meta.json

| 區塊 | 用途 |
| --- | --- |
| tags、tiers、coverStyles | 標籤、級別、封面畫風的代號與中文名 |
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
| similarGames | 相似遊戲：款數、同開發商與級別加分、最低相似度、加重計分的類型標籤 |
| achievements | 成就等級名、計算常數、各路線門檻 |

## 如何新增遊戲

1. 在 `games.tsv` 加一列，20 欄依序填好，id 不可重複。
2. tags 與 style 使用 meta.json 已有的代號；motif 的背景見 `src/cover/backdrops.ts`、構圖見 `src/cover/layouts.ts`、物件見 `src/cover/art/`；A 級需先在 `src/cover/epic/` 畫一個專屬場景。
3. 續作或外傳設定 entryType，prevId 填前作 id。
4. 執行 `npm run validate`、`npm run check:cover`、`npm run check:copy`，確認沒有 ERROR 與 FAIL。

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
| `npm run check:copy` | 標語、介紹與名稱是否重複或套版 |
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
