import fs from "fs";
import gulp from "gulp";
import fileInclude from "gulp-file-include";
import webpHtmlNosvg from "gulp-webp-html-nosvg";
import versionNumber from "gulp-version-number";
import formatHTML from "gulp-format-html";
import typograf from "gulp-typograf";
import { i18n } from "../config/i18n.js";

const { defaultLang, siteUrl, languages } = i18n;

// Языки, которые собираем: основной + те, где есть переведённые страницы
const activeLangs = Object.keys(languages).filter(
	(lang) => lang === defaultLang || languages[lang].pages?.length
);

const hasPage = (lang, page) => lang === defaultLang || languages[lang].pages.includes(page);
const langDir = (lang) => (lang === defaultLang ? "" : `${lang}/`);
// Путь страницы от корня сайта: index.html -> папка
const pagePath = (lang, page) => `/${langDir(lang)}${page === "index.html" ? "" : page}`;

// Словарь языка — все файлы src/locales/<lang>/*.json, имя файла = первая часть ключа (common.json -> common.*)
// Читаем при каждой сборке, чтобы watcher подхватывал правки
const loadDict = (lang) => {
	const dir = `${app.path.srcFolder}/locales/${lang}`;
	if (!fs.existsSync(dir)) return {};
	return Object.fromEntries(
		fs.readdirSync(dir)
			.filter((file) => file.endsWith(".json"))
			.map((file) => [file.slice(0, -5), JSON.parse(fs.readFileSync(`${dir}/${file}`, "utf8"))])
	);
};
const lookup = (dict, key) =>
	key.split(".").reduce((obj, part) => (obj == null ? undefined : obj[part]), dict);

const langSwitcher = (lang, page) => {
	const root = lang === defaultLang ? "" : "../";
	const items = activeLangs
		.map((target) => {
			const { label, name } = languages[target];
			const targetPage = hasPage(target, page) ? page : "index.html";
			const file = targetPage === "index.html" ? "" : targetPage;
			const href = (target === lang ? file : `${root}${langDir(target)}${file}`) || "./";
			const current = target === lang ? " lang-switcher__link_current" : "";
			return `<li><a class="lang-switcher__link${current}" href="${href}" hreflang="${target}" lang="${target}" title="${name}">${label}</a></li>`;
		})
		.join("");
	return `<div class="lang-switcher"><button class="lang-switcher__current" type="button" aria-label="Language">${languages[lang].label}</button><ul class="lang-switcher__list">${items}</ul></div>`;
};

const hreflangTags = (page) => {
	const langs = activeLangs.filter((lang) => hasPage(lang, page));
	if (langs.length < 2) return "";
	return [...langs, "x-default"]
		.map((lang) => {
			const href = siteUrl + pagePath(lang === "x-default" ? defaultLang : lang, page);
			return `<link rel="alternate" hreflang="${lang}" href="${href}" />`;
		})
		.join("\n  ");
};

const buildLang = (lang) => {
	const task = () => {
		const isDefault = lang === defaultLang;
		const root = isDefault ? "" : "../";
		const dict = loadDict(lang);
		const fallbackDict = isDefault ? dict : loadDict(defaultLang);
		const src = isDefault
			? app.path.src.html
			: languages[lang].pages.map((page) => `${app.path.srcFolder}/${page}`);

		let stream = gulp.src(src)
			.pipe(app.plugins.plumber(
				app.plugins.notify.onError({
					title: "HTML",
					message: "Error: <%= error.message %>"
				}))
			)
			.pipe(fileInclude())
			// {{t:key}} — текст из словаря, при отсутствии перевода берётся английский
			.pipe(app.plugins.replace(/\{\{t:([\w.-]+)\}\}/g, function (match, key) {
				let value = lookup(dict, key);
				if (typeof value !== "string") {
					console.warn(`[i18n] ${lang}: нет перевода "${key}" (${this.file.basename})`);
					value = lookup(fallbackDict, key);
				}
				if (typeof value !== "string") {
					console.warn(`[i18n] нет ключа "${key}" в ${defaultLang}.json`);
					return match;
				}
				return value;
			}))
			.pipe(app.plugins.replace(/\{\{(lang|root|langStyles|home|hreflang|langSwitcher|url|active)(?::([^}]+))?\}\}/g, function (match, name, arg) {
				const page = this.file.basename;
				switch (name) {
					case "lang": return lang;
					case "root": return root;
					case "langStyles":
						return (languages[lang].styles || [])
							.map((name) => `<link rel="stylesheet" href="${root}css/${name}.min.css" />`)
							.join("\n  ");
					case "home": return pagePath(lang, "index.html");
					case "hreflang": return hreflangTags(page);
					case "langSwitcher": return langSwitcher(lang, page);
					// Ссылка на страницу: если она не переведена — ведём на английскую
					case "url": {
						const [target, hash = ""] = arg.split("#");
						const href = hasPage(lang, target) ? target : root + target;
						return hash ? `${href}#${hash}` : href;
					}
					case "active": return page === arg ? " menu__link_current" : "";
				}
			}))
			.pipe(app.plugins.replace(/@img\//g, `${root}img/`))
			.pipe(
				app.plugins.if(
					app.isBuild,
					webpHtmlNosvg()
				)
			)
			.pipe(
				app.plugins.if(
					app.isBuild,
					versionNumber({
						'value': '%DT%',
						'append': {
							'key': '_v',
							'cover': 0,
							'to': [
								'css',
								'js',
							]
						},
						'output': {
							'file': 'gulp/version.json'
						}
					})
				)
			)
			.pipe(
				app.plugins.if(
					app.isBuild,
					formatHTML()
				)
			);

		if (languages[lang].typograf) {
			stream = stream.pipe(typograf({
				locale: languages[lang].typograf,
				disableRule: languages[lang].typografDisable
			}));
		}

		return stream
			.pipe(gulp.dest(`${app.path.build.html}${langDir(lang)}`))
			.pipe(app.plugins.browsersync.stream());
	};
	task.displayName = `html:${lang}`;
	return task;
};

export const html = gulp.parallel(...activeLangs.map(buildLang));
