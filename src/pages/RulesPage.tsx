import { useEffect } from 'react'
import { useGame } from '../app/GameContext.tsx'
import { prefersReducedMotion } from '../app/useReducedMotion.ts'
import { PriceSection } from '../components/rules/PriceSection.tsx'
import {
  AchievementSection, BuySection, EndSection, ListSection, StatsSection,
} from '../components/rules/PlaySections.tsx'
import { headingId } from '../components/rules/RuleSection.tsx'
import { IntroSection, SetupSection, TimeSection } from '../components/rules/StartSections.tsx'
import { rulesFacts } from '../lib/rulesFacts.ts'
import type { Phase } from '../game/index.ts'

const TOC: [id: string, label: string][] = [
  ['intro', '這是什麼'],
  ['setup', '開局與模式'],
  ['time', '時間'],
  ['price', '價格與特賣'],
  ['buy', '購買與退款'],
  ['lists', '願望單與遊戲庫'],
  ['stats', '統計與帳號價值'],
  ['achievements', '成就'],
  ['end', '結算與重置'],
]

const BACK: Record<Phase, [href: string, label: string] | null> = {
  setup: ['#/store', '返回開局畫面'],
  playing: null,
  ended: ['#/settle', '返回結算'],
}

function jump(id: string) {
  const heading = document.getElementById(headingId(id))
  heading?.focus({ preventScroll: true })
  const behavior = prefersReducedMotion() ? 'auto' : 'smooth'
  heading?.closest('section')?.scrollIntoView({ behavior, block: 'start' })
}

export function RulesPage() {
  const { state, meta } = useGame()
  const facts = rulesFacts(meta)
  const back = BACK[state.phase]

  // 要用大括號：新版瀏覽器的 scrollTo 會回傳 Promise
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [])

  // data-no-shortcut：焦點在標題上時按 Space 是捲動，不是下一天
  return (
    <main className="page rules-page" data-no-shortcut>
      <h1>遊戲規則</h1>
      <p>逛商城、等特賣、看史低，看看你的錢包能撐多久。</p>
      {back && <p><a href={back[0]}>{back[1]}</a></p>}
      <nav className="row rules-toc" aria-label="規則目錄">
        {TOC.map(([id, label]) => (
          <button key={id} type="button" onClick={() => jump(id)}>{label}</button>
        ))}
      </nav>
      <IntroSection />
      <SetupSection facts={facts} />
      <TimeSection facts={facts} />
      <PriceSection facts={facts} />
      <BuySection facts={facts} />
      <ListSection facts={facts} />
      <StatsSection />
      <AchievementSection facts={facts} />
      <EndSection />
    </main>
  )
}
