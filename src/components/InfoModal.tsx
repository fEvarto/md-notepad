import React, { useEffect, useRef, useState } from 'react'
import { getRandomTip, getRandomTipExcluding, type Tip } from '../data/tips'
import { InfoInIcon, LightbulbIcon, SettingsIcon, SparklesIcon } from './Icons'
import { translate } from '../i18n'
import {
  InfoTab,
  SettingsTab,
  TipsTab,
  WhatsNewTab,
  useModalFocus,
  useSettingsCategory,
  useSettingsSearch,
} from './info-modal'
import type { InfoModalProps } from './info-modal/types'

export function InfoModal(props: InfoModalProps): React.JSX.Element | null {
  const {
    language,
    isOpen,
    onClose,
    activeTab,
    onTabChange,
    theme,
    accentColor,
    spellCheckLanguage,
    toolbarButtonOrder,
    visibleToolbarButtons,
  } = props
  const t = (text: string) => translate(language, text)
  const modalRef = useRef<HTMLDivElement | null>(null)
  const settingsPaneRef = useRef<HTMLDivElement | null>(null)
  const [currentTip, setCurrentTip] = useState<Tip>(getRandomTip())
  const [settingsQuery, setSettingsQuery] = useState('')
  const [spellCheckLanguageDraft, setSpellCheckLanguageDraft] = useState(spellCheckLanguage)
  const settingsResultCount = useSettingsSearch({
    activeTab,
    query: settingsQuery,
    paneRef: settingsPaneRef,
    theme,
    accentColor,
    toolbarButtonOrder,
    visibleToolbarButtons,
    language,
  })
  const [currentCategory, setCurrentCategory] = useSettingsCategory(activeTab, language, modalRef)
  useModalFocus(isOpen, modalRef, onClose)

  useEffect(() => {
    setSpellCheckLanguageDraft(spellCheckLanguage)
  }, [spellCheckLanguage])

  useEffect(() => {
    // Generate a new random tip when tips tab is opened
    if (activeTab === 'tips') {
      const timer = setTimeout(() => {
        setCurrentTip(prevTip => getRandomTipExcluding(prevTip))
      }, 0)
      return () => clearTimeout(timer)
    }
  }, [activeTab])

    const tabOrder = ['settings', 'tips', 'info', 'whatsnew'] as const
  const handleTabKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>) => {
    const currentIndex = tabOrder.findIndex((tab) => `info-tab-${tab}` === event.currentTarget.id)
    let nextIndex = currentIndex
    if (event.key === 'ArrowRight') nextIndex = (currentIndex + 1) % tabOrder.length
    else if (event.key === 'ArrowLeft') nextIndex = (currentIndex - 1 + tabOrder.length) % tabOrder.length
    else if (event.key === 'Home') nextIndex = 0
    else if (event.key === 'End') nextIndex = tabOrder.length - 1
    else return

    event.preventDefault()
    const nextTab = tabOrder[nextIndex]
    onTabChange(nextTab)
    document.getElementById(`info-tab-${nextTab}`)?.focus()
  }

  if (!isOpen) return null

  return (
    <div
      className="modal-overlay"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose()
        }
      }}
    >
      <div
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="info-title"
        ref={modalRef}
        tabIndex={-1}
      >
        <h2 id="info-title">MD-Notepad</h2>

        <div className="modal-tabs" role="tablist" aria-label={t('Information and settings')}>
          <button
                        id="info-tab-settings"
                        aria-controls="info-tabpanel"
            tabIndex={activeTab === 'settings' ? 0 : -1}
            onKeyDown={handleTabKeyDown}
            className={`tab-button ${activeTab === 'settings' ? 'active' : ''}`}
            onClick={() => onTabChange('settings')}
            aria-selected={activeTab === 'settings'}
            role="tab"
          >
            <span className="tab-button-icon" aria-hidden="true">
              <SettingsIcon />
            </span>
            <span>{t('Settings')}</span>
          </button>
          <button
                        id="info-tab-tips"
                        aria-controls="info-tabpanel"
            tabIndex={activeTab === 'tips' ? 0 : -1}
            onKeyDown={handleTabKeyDown}
            className={`tab-button ${activeTab === 'tips' ? 'active' : ''}`}
            onClick={() => onTabChange('tips')}
            aria-selected={activeTab === 'tips'}
            role="tab"
          >
            <span className="tab-button-icon" aria-hidden="true">
              <LightbulbIcon />
            </span>
            <span>{t('Tips')}</span>
          </button>
          <button
                        id="info-tab-info"
                        aria-controls="info-tabpanel"
            tabIndex={activeTab === 'info' ? 0 : -1}
            onKeyDown={handleTabKeyDown}
            className={`tab-button ${activeTab === 'info' ? 'active' : ''}`}
            onClick={() => onTabChange('info')}
            aria-selected={activeTab === 'info'}
            role="tab"
          >
            <span className="tab-button-icon" aria-hidden="true">
              <InfoInIcon />
            </span>
            <span>{t('Info')}</span>
          </button>
          <button
                        id="info-tab-whatsnew"
                        aria-controls="info-tabpanel"
            tabIndex={activeTab === 'whatsnew' ? 0 : -1}
            onKeyDown={handleTabKeyDown}
            className={`tab-button ${activeTab === 'whatsnew' ? 'active' : ''}`}
            onClick={() => onTabChange('whatsnew')}
            aria-selected={activeTab === 'whatsnew'}
            role="tab"
          >
            <span className="tab-button-icon" aria-hidden="true">
              <SparklesIcon />
            </span>
            <span>{t("What's New")}</span>
          </button>
        </div>

        <div className="modal-content" id="info-tabpanel" role="tabpanel" aria-labelledby={`info-tab-${activeTab}`}>
          {activeTab === 'whatsnew' && <WhatsNewTab translate={t} />}
          {activeTab === 'settings' && (
            <SettingsTab
              info={props}
              modalRef={modalRef}
              settingsPaneRef={settingsPaneRef}
              settingsQuery={settingsQuery}
              setSettingsQuery={setSettingsQuery}
              settingsResultCount={settingsResultCount}
              currentCategory={currentCategory}
              setCurrentCategory={setCurrentCategory}
              spellCheckLanguageDraft={spellCheckLanguageDraft}
              setSpellCheckLanguageDraft={setSpellCheckLanguageDraft}
            />
          )}

          {activeTab === 'tips' && (
            <TipsTab
              tip={currentTip}
              onNextTip={() => setCurrentTip((previousTip) => getRandomTipExcluding(previousTip))}
              translate={t}
            />
          )}
          {activeTab === 'info' && <InfoTab translate={t} />}
        </div>

        <div className="modal-actions">
          <button
            onClick={() => {
              onClose()
            }}
          >
            {t('Close')}
          </button>
        </div>
      </div>
    </div>
  )
}
