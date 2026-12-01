import gulp from "gulp";
import webp from "gulp-webp";
import imagemin from "gulp-imagemin";

const plumber = () => app.plugins.plumber(
	app.plugins.notify.onError({
		title: "IMAGES",
		message: "Error: <%= error.message %>"
	})
);

// WebP-копии (только в build). Отдельным потоком: в общей цепочке с imagemin
// и повторным gulp.src часть webp-файлов случайным образом не записывалась
const imagesWebp = (done) => {
	if (!app.isBuild) return done();
	return gulp.src(app.path.src.images)
		.pipe(plumber())
		.pipe(app.plugins.newer({ dest: app.path.build.images, ext: ".webp" }))
		.pipe(webp())
		.pipe(gulp.dest(app.path.build.images));
};

// Оригиналы jpg/png (в build — сжатые)
const imagesRaster = () => {
	return gulp.src(app.path.src.images)
		.pipe(plumber())
		.pipe(app.plugins.newer(app.path.build.images))
		.pipe(
			app.plugins.if(
				app.isBuild,
				imagemin({
					progressive: true,
					svgoPlugins: [{ removeViewBox: false }],
					interlaced: true,
					optimizationLevel: 3 // 0 to 7
				})
			)
		)
		.pipe(gulp.dest(app.path.build.images))
		.pipe(app.plugins.browsersync.stream());
};

const imagesSvg = () => {
	return gulp.src(app.path.src.svg)
		.pipe(gulp.dest(app.path.build.images))
		.pipe(app.plugins.browsersync.stream());
};

export const images = gulp.parallel(imagesWebp, imagesRaster, imagesSvg);
