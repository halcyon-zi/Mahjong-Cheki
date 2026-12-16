import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
import zh from './zh-CN/translation.json'
import ja from './ja-JP/translation.json'
void i18n
  .use(initReactI18next)
  .init({
    resources: { 'zh-CN': { translation: zh }, 'ja-JP': { translation: ja } },
    lng: 'zh-CN',
    fallbackLng: 'zh-CN',
    interpolation: { escapeValue: false },
    showSupportNotice: false,
  })
export default i18n
