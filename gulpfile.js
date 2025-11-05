const { src, dest, watch, parallel, series } = require('gulp');

const fileInclude = require('gulp-file-include');
const sass = require('gulp-sass')(require('sass'));
const cssnano = require('gulp-cssnano');
const concat = require('gulp-concat'); // Переконайтеся, що ви його встановили!
const uglify = require('gulp-uglify');
const imagemin = require('gulp-imagemin');
const browserSync = require('browser-sync').create();
const clean = require('gulp-clean'); // Потрібен для очищення 'dist'

// Шляхи до файлів (ОНОВЛЕНО)
const paths = {
  app: {
    // Всі шляхи тепер починаються з 'src/app/'
    html: 'src/app/*.html',
    partials: 'src/app/components/**/*.html',
    scss: 'src/app/scss/main.scss', // Головний scss файл
    js: 'src/app/js/main.js', // Головний js файл
    imgs: 'src/app/imgs/**/*.*',
    allJS: 'src/app/js/**/*.js', // Всі js файли (для вотчера)
    allSCSS: 'src/app/scss/**/*.scss', // Всі scss файли (для вотчера)
    allHTML: 'src/app/**/*.html', // Всі html файли (для вотчера)
  },
  dist: {
    base: 'dist/',
    css: 'dist/css/',
    js: 'dist/js/',
    imgs: 'dist/imgs/',
  },
};

// Таск для очищення папки dist
function cleanDist() {
  // Додаємо { read: false, allowEmpty: true } для безпечного очищення
  return src(paths.dist.base, { read: false, allowEmpty: true }).pipe(clean());
}

// Таск для обробки HTML
function htmlTask() {
  return src(paths.app.html) // Беремо тільки index.html з кореня 'src/app/'
    .pipe(
      fileInclude({
        prefix: '@@',
        basepath: '@file',
      })
    )
    .pipe(dest(paths.dist.base))
    .pipe(browserSync.stream()); // Оновлення сторінки
}

// Таск для компіляції SCSS
function scssTask() {
  return src(paths.app.scss, { allowEmpty: true }) // allowEmpty на випадок, якщо файл ще порожній
    .pipe(sass())
    .pipe(cssnano())
    .pipe(concat('main.min.css')) // Перейменовуємо для порядку
    .pipe(dest(paths.dist.css))
    .pipe(browserSync.stream());
}

// Таск для обробки JavaScript
function jsTask() {
  return src(paths.app.js, { allowEmpty: true }) // allowEmpty
    .pipe(concat('main.min.js'))
    .pipe(uglify())
    .pipe(dest(paths.dist.js))
    .pipe(browserSync.stream());
}

// Таск для оптимізації зображень
function imgTask() {
  return src(paths.app.imgs)
    .pipe(imagemin())
    .pipe(dest(paths.dist.imgs))
    .pipe(browserSync.stream());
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
  watch(paths.app.allHTML, htmlTask);
  watch(paths.app.allSCSS, scssTask);
  watch(paths.app.allJS, jsTask);
  watch(paths.app.imgs, imgTask);
}

// Таск 'build' для фінальної збірки
exports.build = series(
  cleanDist,
  parallel(htmlTask, scssTask, jsTask, imgTask)
);

// Таск за замовчуванням (gulp або npm start)
exports.default = series(
  cleanDist, // Чистимо 'dist' перед збіркою
  parallel(htmlTask, scssTask, jsTask, imgTask), // Збираємо все
  parallel(serverTask, watchTask) // Запускаємо сервер і вотчер
);