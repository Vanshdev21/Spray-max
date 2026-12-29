import { ANSWERS, EMAIL } from '@/lib/site'

export function Delivery() {
  return (
    <section id="delivery" className="px bg-white pb-20 pt-[calc(var(--nav)+40px)] md:pb-32 md:pt-[calc(var(--nav)+72px)]">
      <div className="grid gap-x-16 gap-y-10 md:grid-cols-[1fr_1.35fr]">
        <div>
          <h2 className="h h2 text-blue">Before you pay</h2>
          <p className="mt-5 max-w-[34ch] text-[20px] leading-snug">Anything else, write to <a className="link font-semibold text-blue" href={`mailto:${EMAIL}`}>{EMAIL}</a>. They answer within 24 hours.</p>
        </div>
        <dl className="grid gap-9">
          {ANSWERS.map((x) => (
            <div key={x.q}>
              <dt className="text-[26px] font-bold leading-tight text-blue md:text-[32px]">{x.q}</dt>
              <dd className="mt-2 max-w-[58ch] text-[19px]">{x.a}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  )
}
