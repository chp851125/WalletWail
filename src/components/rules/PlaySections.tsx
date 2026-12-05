import type { rulesFacts } from '../../lib/rulesFacts.ts'
import { RuleSection } from './RuleSection.tsx'

type Facts = ReturnType<typeof rulesFacts>

export function BuySection({ facts }: { facts: Facts }) {
  return (
    <RuleSection id="buy" title="購買與退款">
      <h3>購買</h3>
      <ul>
        <li>購物車不鎖價，結帳以當天價格計算。</li>
        <li>整張訂單一起成功或失敗：餘額不夠或超過限購款數，就一款都不會買。</li>
        <li>已擁有的遊戲可以看詳情，會顯示購買價與日期，但不能再買。</li>
      </ul>
      <h3>退款</h3>
      <ul>
        <li>購買當天到之後第 {facts.refundWindowDays} 天，可以無條件全額退款。</li>
        {facts.refundOncePerGame && <li>同款遊戲只能退款一次，退款後可以再買。</li>}
        <li>退款不計入統計、史低命中、帳號價值與買入類成就，但會保留退款紀錄。</li>
      </ul>
    </RuleSection>
  )
}

export function ListSection({ facts }: { facts: Facts }) {
  return (
    <RuleSection id="lists" title="願望單、遊戲庫與已玩標記">
      <ul>
        <li>願望單不會通知，可依折扣、現價、離史低距離、加入日排序，並標示正處於史低的遊戲。買下後自動移出。</li>
        <li>
          遊戲庫列出每款的購買價、現價與史低；現價較低標「晚買更划算」，較高標「早買賺到」。
        </li>
        <li>玩過的遊戲可以自己標記為「已玩」，用來計算未玩比例。</li>
        <li>首頁的「新品上架」收錄發售 {facts.showcaseDays} 天內的遊戲。</li>
      </ul>
    </RuleSection>
  )
}

const TERMS: [string, string][] = [
  ['最高價', '庫內遊戲的原價總和。'],
  ['最低價', '庫內遊戲的史低總和。'],
  ['實付', '庫內遊戲實際付出的金額。'],
  ['省下', '最高價減去實付。'],
  ['離史低差距', '實付減去最低價。'],
  ['史低命中率', '庫內遊戲中，購買當時是史低的比例。'],
  ['未玩比例', '庫內遊戲中，還沒標記已玩的比例。'],
  ['每小時成本', '實付除以庫內遊戲的遊玩時數總和。'],
]

export function StatsSection() {
  return (
    <RuleSection id="stats" title="統計與帳號價值">
      <ul>
        {TERMS.map(([term, text]) => (
          <li key={term}><strong>{term}</strong>：{text}</li>
        ))}
      </ul>
    </RuleSection>
  )
}

export function AchievementSection({ facts }: { facts: Facts }) {
  return (
    <RuleSection id="achievements" title="成就">
      <ul>
        <li>
          共 {facts.routeCount} 條路線，每條分{facts.tierLabels.join('、')}，總計 {facts.totalTiers} 階。
        </li>
        <li>只在這一局累計，不會帶到下一局。</li>
        <li>買入類成就只計沒有退款的購買。</li>
        <li>「預算大師」只在結算時計算，無限金錢模式不計。</li>
      </ul>
    </RuleSection>
  )
}

export function EndSection() {
  return (
    <RuleSection id="end" title="結算與重置">
      <ul>
        <li>結算後就不能再購買或退款。結算頁可以開新的一局，或用同一個種子重玩。</li>
        <li>重置會清空所有進度，回到開局畫面。</li>
        <li>本站不儲存任何資料，重整頁面也會回到開局畫面。</li>
      </ul>
    </RuleSection>
  )
}
