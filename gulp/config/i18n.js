// Настройки мультиязычности
// Английский собирается в корень билда (все страницы), остальные языки — в подпапки (/uk/, /de/ ...)
// pages — какие страницы уже переведены. Язык с пустым списком не собирается и не показывается в переключателе
// Юридические страницы (privacy-policy, terms, dpa) пока только на английском
// FAQ тоже только на английском: вопросы и ответы отдаёт бэкенд
// styles — дополнительные css этого языка (из src/scss/<name>.scss)
// typografDisable — правила typograf, которые нужно отключить для языка
export const i18n = {
	defaultLang: "en",
	siteUrl: "https://scroogefrog.ai",
	languages: {
		en: { label: "EN", name: "English", typograf: ["ru", "en-US"] },
		uk: { label: "UA", name: "Українська", typograf: ["uk", "en-US"], pages: ["index.html", "plans.html", "google-ads-refund.html", "proc.html"] },
		de: { label: "DE", name: "Deutsch", typograf: ["de", "en-US"], pages: ["index.html", "plans.html", "google-ads-refund.html", "proc.html"] },
		fr: {
			label: "FR",
			name: "Français",
			typograf: ["fr", "en-US"],
			// Во французском перед ? ! : ; нужен пробел — правило его удаляет
			typografDisable: ["common/space/delBeforePunctuation"],
			pages: ["index.html", "plans.html", "google-ads-refund.html", "proc.html"],
		},
		ja: { label: "JA", name: "日本語", typograf: null, styles: ["fonts-ja"], pages: ["index.html", "plans.html", "google-ads-refund.html", "proc.html"] },
	},
};
