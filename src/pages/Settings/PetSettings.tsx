import { useTranslation } from 'react-i18next'
import { useRef } from 'react'
import Avatar from '@/components/Avatar'
import { defaultPets, savePets, usePets } from '@/services/pets'
import { readPack, validateNames } from '@/services/petPack'

export default function PetSettings() {
  const { t } = useTranslation()
  const { busy, error, pack } = usePets()
  const picker = useRef<HTMLInputElement>(null)
  return (
    <details className="config-group">
      <summary>
        {t('pets.title')} · {pack?.name ?? t('pets.none')}
      </summary>
      <div className="stack">
        <p>{t('pets.help')}</p>
        <input
          hidden
          type="file"
          accept=".zip"
          ref={picker}
          onChange={(e) => {
            const file = e.target.files?.[0]
            e.target.value = ''
            if (file && (!pack || confirm(t('pets.replace'))))
              void savePets(async () => ({
                ...(await readPack(file)),
                enabled: pack?.enabled ?? true,
              }))
          }}
        />
        <button
          type="button"
          disabled={busy}
          onClick={() => picker.current?.click()}
        >
          {t('pets.import')}
        </button>
        <button
          type="button"
          disabled={busy}
          onClick={() => {
            if (!pack || confirm(t('pets.replace'))) void savePets(defaultPets)
          }}
        >
          {t('pets.restore')}
        </button>
        {busy && <p role="status">{t('pets.wait')}</p>}
        {error && (
          <p role="alert" className="field-error">
            {t('pets.error')}
          </p>
        )}
        {pack && (
          <>
            <label>
              <input
                type="checkbox"
                checked={pack.enabled}
                disabled={busy}
                onChange={() =>
                  void savePets(async () => ({
                    ...pack,
                    enabled: !pack.enabled,
                  }))
                }
              />{' '}
              {t('pets.enable')}
            </label>
            <form
              className="stack"
              key={JSON.stringify(
                pack.characters.map((c) => [c.id, c.nicknames]),
              )}
              onSubmit={(e) => {
                e.preventDefault()
                const fields = new FormData(e.currentTarget)
                void savePets(async () => {
                  const characters = pack.characters.map((c, i) => ({
                    ...c,
                    nicknames: String(fields.get(String(i)))
                      .split(/\r?\n/)
                      .map((s) => s.trim())
                      .filter(Boolean),
                  }))
                  validateNames(characters)
                  return { ...pack, characters }
                })
              }}
            >
              <p>{t('pets.names')}</p>
              {pack.characters.map((c, i) => (
                <label
                  key={c.id}
                  style={{ display: 'flex', gap: 12, alignItems: 'center' }}
                >
                  <Avatar name={c.nicknames[0] ?? ''} index={i} />
                  <textarea
                    aria-label={c.id}
                    style={{ flex: 1, minWidth: 0 }}
                    rows={2}
                    name={String(i)}
                    defaultValue={c.nicknames.join('\n')}
                  />
                </label>
              ))}
              <button disabled={busy}>{t('pets.save')}</button>
            </form>
            <button
              type="button"
              disabled={busy}
              onClick={() => {
                if (confirm(t('pets.confirm')))
                  void savePets(async () => undefined)
              }}
            >
              {t('pets.remove')}
            </button>
          </>
        )}
      </div>
    </details>
  )
}
