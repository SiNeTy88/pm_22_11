const { src, dest, watch, parallel, series } = require('gulp');

const fileInclude = require('gulp-file-include');
const sass = require('gulp-sass')(require('sass'));
const cssnano = require('gulp-cssnano');
const concat = require('gulp-concat');
const uglify = require('gulp-uglify');
const imagemin = require('gulp-imagemin');
const browserSync = require('browser-sync').create();
const clean = require('gulp-clean');

// Шляхи до файлів
const paths = {
  app: {
    html: 'src/app/*.html',
    partials: 'src/app/components/**/*.html',
    scss: 'src/app/scss/main.scss',
    js: 'src/app/js/main.js',
    imgs: 'src/app/imgs/**/*.*',
    allJS: 'src/app/js/**/*.js',
    allSCSS: 'src/app/scss/**/*.scss',
    allHTML: 'src/app/**/*.html',
  },
  dist: {
    base: 'dist/',
    css: 'dist/css/',
    js: 'dist/js/',
    imgs: 'dist/imgs/',
  },
  // Шляхи до Bootstrap у node_modules
  bootstrap: {
    css: 'node_modules/bootstrap/dist/css/bootstrap.min.css',
    js: 'node_modules/bootstrap/dist/js/bootstrap.bundle.min.js'
  }
};

function cleanDist() {
  return src(paths.dist.base, { read: false, allowEmpty: true }).pipe(clean());
}

// --- НОВІ ТАСКИ ДЛЯ BOOTSTRAP (Завдання 3) ---
function copyBootstrapCss() {
    return src(paths.bootstrap.css)
        .pipe(dest(paths.dist.css));
}

function copyBootstrapJs() {
    return src(paths.bootstrap.js)
        .pipe(dest(paths.dist.js));
}
// ---------------------------------------------

function htmlTask() {
  return src(paths.app.html)
    .pipe(fileInclude({ prefix: '@@', basepath: '@file' }))
    .pipe(dest(paths.dist.base))
    .pipe(browserSync.stream());
}

function scssTask() {
  return src(paths.app.scss, { allowEmpty: true })
    .pipe(sass())
    .pipe(cssnano())
    .pipe(concat('main.min.css'))
    .pipe(dest(paths.dist.css))
    .pipe(browserSync.stream());
}

function jsTask() {
  return src(paths.app.js, { allowEmpty: true })
    .pipe(concat('main.min.js'))
    .pipe(uglify())
    .pipe(dest(paths.dist.js))
    .pipe(browserSync.stream());
}

function imgTask() {
  return src(paths.app.imgs, { encoding: false })    //.pipe(imagemin())
    .pipe(dest(paths.dist.imgs))
    .pipe(browserSync.stream());
}

function serverTask() {
  browserSync.init({
    server: { baseDir: paths.dist.base },
  });
}

function watchTask() {
  watch(paths.app.allHTML, htmlTask);
  watch(paths.app.allSCSS, scssTask);
  watch(paths.app.allJS, jsTask);
  watch(paths.app.imgs, imgTask);
}

// Додаємо Bootstrap таски у build та default
exports.build = series(
  cleanDist,
  parallel(copyBootstrapCss, copyBootstrapJs, htmlTask, scssTask, jsTask, imgTask)
);

exports.default = series(
  cleanDist,
  parallel(copyBootstrapCss, copyBootstrapJs, htmlTask, scssTask, jsTask, imgTask),
  parallel(serverTask, watchTask)
);