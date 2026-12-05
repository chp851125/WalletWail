import type { rulesFacts } from '../../lib/rulesFacts.ts'
import { RuleSection } from './RuleSection.tsx'

const HEADERS = ['節日', '日期', '天數', '規模', '主題標籤']

export function PriceSection({ facts }: { facts: ReturnType<typeof rulesFacts> }) {
  const [flashMin, flashMax] = facts.flashPerDay
  return (
    <RuleSection id="price" title="價格與特賣">
      <p>價格每天都可能變動。</p>
      <h3>特賣種類</h3>
      <ul>
        <li>平日特賣：不定期出現，每款遊戲打折的勤快程度不同。</li>
        <li>節日特賣：照下面的節日表舉行。有主題標籤的節日，只有符合標籤的遊戲參加。</li>
        <li>每日閃購：每天 {flashMin}–{flashMax} 款。</li>
      </ul>
      <h3>節日表</h3>
      <table className="rules-table">
        <thead>
          <tr>{HEADERS.map((h) => <th key={h} scope="col">{h}</th>)}</tr>
        </thead>
        <tbody>
          {facts.events.map((e) => (
            <tr key={e.id}>
              {[e.zh, e.dateText, `${e.days} 天`, e.scaleZh, e.themeTags.join('、') || '不限'].map(
                (value, i) => <td key={HEADERS[i]} data-label={HEADERS[i]}>{value}</td>,
              )}
            </tr>
          ))}
        </tbody>
      </table>
      <h3>折扣上限</h3>
      <p>
        每款遊戲每局都有自己的折扣上限，只有少數會出現 {facts.megaLevel}% 以上的「神骨折」。
      </p>
      <p>新作發售後 {facts.noDiscountDays} 天內不打折。</p>
      <h3>價格歷史與史低</h3>
      <p>價格歷史涵蓋開局前 {facts.preHistoryDays} 天，史低只算到「今天」為止。</p>
      <ul>
        <li>史低：正在特賣，而且價格是目前為止最低的。</li>
        <li>接近史低：正在特賣，價格不超過史低的 {facts.nearLowPercent}%。</li>
        <li>非史低：其他情況；從沒特賣過的遊戲會顯示「尚無特賣紀錄」。</li>
      </ul>
    </RuleSection>
  )
}
