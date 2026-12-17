import PetSettings from './PetSettings'
import { GradeArt } from '@/components/GradeArt'
import { Link } from 'react-router'
import { useGame } from '@/stores/game'
import { useState, type FormEvent, type ReactNode } from 'react'
import { PausedSessions } from '../Session'
import { useTranslation } from 'react-i18next'
import { createDefaultConfig } from '@/config/defaults'
import { inspectConfig, type FieldErrors } from '@/config/validate'
import { loadConfig, saveConfig } from '@/services/config'
import type { GameConfig } from '@/types'

export default function Settings() {
  const { t } = useTranslation()
  const { current, paused, history, clearSessions } = useGame((s) => s)
  const [notice, setNotice] = useState('')
  const [config, setConfig] = useState(loadConfig)
  const [errors, setErrors] = useState<string[]>([])
  const [message, setMessage] = useState('')

  const [issues, setIssues] = useState<FieldErrors>({})
  function field(
    key: string,
    label: ReactNode,
    value: number,
    update: (draft: GameConfig, value: number) => void,
  ) {
    return (
      <label key={key}>
        {label}
        <input
          id={key}
          aria-invalid={!!issues[key]}
          aria-describedby={issues[key] ? key + '-error' : undefined}
          type="number"
          required
          step="any"
          value={Number.isNaN(value) ? '' : value}
          onChange={(event) => {
            const number = event.currentTarget.valueAsNumber
            const draft = structuredClone(config)
            update(draft, number)
            setConfig(draft)
            setMessage('')
            if (errors.length) {
              const next = inspectConfig(draft)
              setErrors(next.errors)
              setIssues(next.fields)
            }
          }}
        />
        {issues[key] && (
          <small className="field-error" id={key + '-error'}>
            {t('feedback.' + issues[key])}
          </small>
        )}
      </label>
    )
  }

  function persist(draft: GameConfig, success: string) {
    setMessage('')
    const { errors: issues, fields } = inspectConfig(draft)
    setIssues(fields)
    setErrors(issues)
    if (issues.length) {
      requestAnimationFrame(() => {
        const invalid = document.querySelectorAll<HTMLInputElement>(
          '.config-group input[aria-invalid=true]',
        )
        for (const input of invalid) {
          const group = input.closest('details')
          if (group) group.open = true
        }
        const first = invalid[0]
        first?.focus({ preventScroll: true })
        first?.scrollIntoView({ block: 'center' })
      })
      return
    }
    try {
      saveConfig(draft)
      setConfig(draft)
      setMessage(success)
    } catch {
      setMessage('ui.actionError')
    }
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    persist(config, 'ui.saved')
  }

  return (
    <section className="stack settings-page">
      <h1>{t('settings')}</h1>
      <p>{t('ui.newOnly')}</p>
      <Link className="button" to="/new">
        ＋ {t('ui.new')}
      </Link>
      <PausedSessions />
      <PetSettings />
      <details className="erase">
        <summary>
          {t('ui.storage')} ·{' '}
          {t('ui.sessionCount', {
            count: paused.length + history.length + Number(!!current),
          })}
        </summary>
        <p>{t('ui.eraseHint')}</p>
        <button
          disabled={!current && !paused.length && !history.length}
          onClick={() => {
            if (!window.confirm(t('ui.eraseConfirm'))) return
            try {
              clearSessions()
              setNotice('ui.erased')
            } catch {
              setNotice('ui.actionError')
            }
          }}
        >
          {t('ui.erase')}
        </button>
        {notice && <p role="status">{t(notice)}</p>}
      </details>
      <form noValidate className="stack" onSubmit={submit}>
        {errors.length > 0 && (
          <div role="alert">
            <p>{t('ui.invalidConfig')}</p>
            <ul>
              {errors.map((error, index) => (
                <li key={index}>
                  {t('validation.' + error, {
                    defaultValue: error
                      .split(' ')
                      .map((part) =>
                        t(`validation.${part}`, {
                          defaultValue: t(`yaku.${part}`, {
                            defaultValue: t(`state.${part}`, {
                              defaultValue: part,
                            }),
                          }),
                        }),
                      )
                      .join(' '),
                  })}
                </li>
              ))}
            </ul>
          </div>
        )}
        <details className="config-group">
          <summary>
            <span aria-hidden="true">01</span>
            {t('ui.poolWeights')}
          </summary>
          <div className="fields">
            {(Object.keys(config.pools) as (keyof GameConfig['pools'])[]).map(
              (id) =>
                field(
                  'pools.' + id,
                  t(`ui.${id}`),
                  config.pools[id],
                  (draft, value) => {
                    draft.pools[id] = value
                  },
                ),
            )}
          </div>
        </details>
        <details className="config-group">
          <summary>
            <span aria-hidden="true">02</span>
            {t('ui.yakuValues')}
          </summary>
          <div className="stack">
            {config.yaku.map((yaku, index) => (
              <div key={yaku.id}>
                <h2>{t(`yaku.${yaku.id}`)}</h2>
                <div className="fields">
                  {field(
                    yaku.id + '.weight',
                    t('ui.weight'),
                    yaku.weight,
                    (draft, value) => {
                      draft.yaku[index]!.weight = value
                    },
                  )}
                  {field(
                    yaku.id + '.points',
                    t('ui.base'),
                    yaku.points,
                    (draft, value) => {
                      draft.yaku[index]!.points = value
                    },
                  )}
                </div>
              </div>
            ))}
          </div>
        </details>
        <details className="config-group">
          <summary>
            <span aria-hidden="true">03</span>
            {t('ui.events')}
          </summary>
          <div className="fields">
            {(Object.keys(config.events) as (keyof GameConfig['events'])[]).map(
              (id) =>
                field(
                  'events.' + id,
                  t(`option.${id}`),
                  config.events[id],
                  (draft, value) => {
                    draft.events[id] = value
                  },
                ),
            )}
          </div>
        </details>
        <details className="config-group">
          <summary>
            <span aria-hidden="true">04</span>
            {t('ui.declarations')}
          </summary>
          <div className="fields">
            {(
              Object.keys(
                config.declarations,
              ) as (keyof GameConfig['declarations'])[]
            ).map((id) =>
              field(
                'declarations.' + id,
                t(`option.${id}`),
                config.declarations[id],
                (draft, value) => {
                  draft.declarations[id] = value
                },
              ),
            )}
          </div>
        </details>
        <details className="config-group">
          <summary>
            <span aria-hidden="true">05</span>
            {t('ui.statePoints')}
          </summary>
          <div className="fields">
            {config.states.map((state, index) =>
              field(
                state.id,
                t(`state.${state.id}`),
                state.points,
                (draft, value) => {
                  draft.states[index]!.points = value
                },
              ),
            )}
          </div>
        </details>
        <details className="config-group">
          <summary>
            <span aria-hidden="true">06</span>
            {t('ui.thresholds')}
          </summary>
          <div className="fields">
            {(
              Object.keys(
                config.thresholds,
              ) as (keyof GameConfig['thresholds'])[]
            ).map((id) =>
              field(
                'thresholds.' + id,
                <GradeArt grade={id} />,
                config.thresholds[id],
                (draft, value) => {
                  draft.thresholds[id] = value
                },
              ),
            )}
          </div>
        </details>
        <div className="config-footer">
          {' '}
          <div className="actions">
            <button className="primary" type="submit">
              {t('ui.save')}
            </button>
            <button
              type="button"
              onClick={() => {
                if (window.confirm(t('feedback.reset')))
                  persist(createDefaultConfig(), 'ui.restored')
              }}
            >
              {t('ui.reset')}
            </button>
          </div>
          {message && (
            <p role={message === 'ui.actionError' ? 'alert' : 'status'}>
              {t(message)}
            </p>
          )}
        </div>
      </form>
    </section>
  )
}
