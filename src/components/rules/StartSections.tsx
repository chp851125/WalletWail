import { formatMoney } from '../../lib/format.ts'
import type { rulesFacts } from '../../lib/rulesFacts.ts'
import { RuleSection } from './RuleSection.tsx'

type Facts = ReturnType<typeof rulesFacts>

export function IntroSection() {
  return (
    <RuleSection id="intro" title="這是什麼">
      <p>在虛構的遊戲平台 WalletWail 裡逛商城、等特賣、買遊戲。</p>
      <p>這裡沒有輸贏。局終看看你的帳號價值、省下多少錢，還有解鎖了哪些成就。</p>
      <p>所有遊戲與公司皆為虛構。</p>
    </RuleSection>
  )
}

export function SetupSection({ facts }: { facts: Facts }) {
  return (
    <RuleSection id="setup" title="開局與模式">
      <h3>模式</h3>
      <ul>
        <li>無限金錢：想買多少就買多少。</li>
        <li>
          自訂金額：自己決定起始金額，範圍 {formatMoney(facts.customMin)} 到{' '}
          {formatMoney(facts.customMax)}。
        </li>
        <li>系統預設：固定 {formatMoney(facts.defaultMoney)}，不會補充。</li>
        <li>
          限購 N 款：起始金額 {formatMoney(facts.limitedMoney)}，同時最多擁有 N 款（預設{' '}
          {facts.limitedDefault}，可設 {facts.limitedMin}–{facts.limitedMax}）。
        </li>
      </ul>
      <h3>局長</h3>
      <p>
        快捷選項 {facts.presets.join(' / ')} 天，預設 {facts.defaultDays} 天；也可以自訂（最少{' '}
        {facts.minDays} 天）{facts.unlimitedLength && '，或選無上限'}。
      </p>
      <p>
        起始日期由局種子決定。有設天數時，局內盡量遇得到節日；{facts.largeEventDays}{' '}
        天以上的局會盡量包含大型節日。
      </p>
      <h3>局種子</h3>
      <p>
        格式是 WAIL-XXXX，留空就隨機產生。輸入同一組種子（並選同樣的局長），會得到同一局的價格劇本；遊戲資料本身不變。
      </p>
      <h3>成人向內容</h3>
      <p>預設隱藏，可在開局畫面或設定頁開啟。重整頁面後會恢復關閉。</p>
    </RuleSection>
  )
}

export function TimeSection({ facts }: { facts: Facts }) {
  return (
    <RuleSection id="time" title="時間">
      <ul>
        <li>按「下一天」（快捷鍵 → 或 Space）前進一天，並回到首頁。</li>
        <li>最後一天仍然可以購買。</li>
        <li>天數到了之後，可以結算，或再玩 {facts.extendOptions.map((n) => `+${n}`).join(' / ')} 天。</li>
        <li>無上限的局不會到期，想結束時從選單手動結算。</li>
      </ul>
    </RuleSection>
  )
}
