const { src, dest, watch, parallel, series } = require('gulp');

// Підключення плагінів
const fileInclude = require('gulp-file-include'); // [cite: 13, 25]
const sass = require('gulp-sass')(require('sass')); // [cite: 13, 27]
const cssnano = require('gulp-cssnano'); // [cite: 14, 27]
const concat = require('gulp-concat'); // 
const uglify = require('gulp-uglify'); // [cite: 14, 28]
const imagemin = require('gulp-imagemin'); // [cite: 14, 29]
const browserSync = require('browser-sync').create(); // [cite: 14, 30]

// Шляхи до файлів
const paths = {
  app: {
    html: 'app/*.html',
    partials: 'app/components/**/*.html',
    scss: 'app/scss/**/*.scss',
    js: 'app/js/**/*.js',
    imgs: 'app/imgs/**/*.*',
  },
  dist: {
    base: 'dist/',
    css: 'dist/css/',
    js: 'dist/js/',
    imgs: 'dist/imgs/',
  },
};

// Таск для обробки HTML (з підтримкою file include) [cite: 25]
function htmlTask() {
  return src(paths.app.html)
    .pipe(
      fileInclude({
        prefix: '@@',
        basepath: '@file',
      })
    )
    .pipe(dest(paths.dist.base));
}

// Таск для компіляції SCSS у CSS з мініфікацією [cite: 27]
function scssTask() {
  return src('app/scss/main.scss') // Припускаємо, що головний файл - main.scss
    .pipe(sass())
    .pipe(cssnano())
    .pipe(dest(paths.dist.css));
}

// Таск для обробки JavaScript (об'єднання і мініфікація) 
function jsTask() {
  return src(paths.app.js)
    .pipe(concat('main.min.js')) // Об'єднання
    .pipe(uglify()) // Мініфікація
    .pipe(dest(paths.dist.js));
}

// Таск для оптимізації зображень [cite: 29]
function imgTask() {
  return src(paths.app.imgs).pipe(imagemin()).pipe(dest(paths.dist.imgs));
}

// Таск для автоматичної синхронізації з браузером 
function serverTask() {
  browserSync.init({
    server: {
      baseDir: paths.dist.base, // Папка 'dist'
    },
  });
}

// Таск для відслідковування змін (watcher) 
function watchTask() {
  watch([paths.app.html, paths.app.partials], htmlTask).on(
    'change',
    browserSync.reload
  );
  watch(paths.app.scss, scssTask).on('change', browserSync.reload);
  watch(paths.app.js, jsTask).on('change', browserSync.reload);
  watch(paths.app.imgs, imgTask).on('change', browserSync.reload);
}

// Таск за замовчуванням для запуску проекту (створить 'dist' )
exports.default = series(
  parallel(htmlTask, scssTask, jsTask, imgTask), // Виконати всі таски збірки
  parallel(serverTask, watchTask) // Запустити сервер і відстеження
);

// Окремий таск 'build' для збірки без запуску сервера
exports.build = parallel(htmlTask, scssTask, jsTask, imgTask);