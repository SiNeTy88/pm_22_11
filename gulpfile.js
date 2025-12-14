const { src, dest, watch, series, parallel } = require('gulp');
const sass = require('gulp-sass')(require('sass'));
const cssnano = require('gulp-cssnano');
const rename = require('gulp-rename');
const uglify = require('gulp-uglify');
const concat = require('gulp-concat');
const imagemin = require('gulp-imagemin');
const fileInclude = require('gulp-file-include');
const browserSync = require('browser-sync').create();

// === HTML ===
const html_task = () => {
    // Шлях до головного файлу: src/app/index.html
    return src('src/app/index.html') 
        .pipe(fileInclude({
            prefix: '@@',
            // ВАЖЛИВО: Вказуємо папку, від якої рахувати шляхи до інклудів (_header.html тощо)
            basepath: 'src/app/' 
        }))
        .pipe(dest('dist'));
};

// === JSON (Копіювання data.json) ===
const json_task = () => {
    // Якщо data.json лежить в корені (біля gulpfile.js)
    return src('data.json')
        .pipe(dest('dist'));
};

// === SCSS ===
const scss_task = () => {
    return src('src/app/scss/*.scss') // Додано src/
        .pipe(sass().on('error', sass.logError))
        .pipe(cssnano())
        .pipe(rename({ suffix: '.min' }))
        .pipe(dest('dist/css'));
};

// === JS ===
const js_task = () => {
    return src('src/app/js/*.js') // Додано src/
        .pipe(concat('script.min.js'))
        .pipe(uglify())
        .pipe(dest('dist/js'));
};

// === Images ===
const img_task = () => {
    return src('src/app/imgs/*.{jpg,jpeg,png,svg,gif,ico,webp}', { encoding: false }) // Додано src/
        .pipe(imagemin())
        .pipe(dest('dist/img'));
};

// === Bootstrap CSS ===
const bootstrapCSS = () => {
    return src('node_modules/bootstrap/dist/css/bootstrap.min.css')
        .pipe(dest('dist/css'));
};

// === Bootstrap JS ===
const bootstrapJS = () => {
    return src('node_modules/bootstrap/dist/js/bootstrap.bundle.min.js')
        .pipe(dest('dist/js'));
};

// === Reload ===
const reload = (done) => {
    browserSync.reload();
    done();
};

// === BrowserSync ===
const browserSync_task = (done) => {
    browserSync.init({
        server: {
            baseDir: 'dist',
        },
        notify: false,
        open: true,
    });
    done();
};

// === Watch ===
const watch_task = () => {
    // Слідкуємо за змінами всередині src/app/
    watch(['src/app/index.html', 'src/app/html/*.html'], series(html_task, reload));
    watch('src/app/scss/**/*.scss', series(scss_task, reload));
    watch('src/app/js/**/*.js', series(js_task, reload));
    watch('src/app/imgs/*', series(img_task, reload));
    watch('data.json', series(json_task, reload));
};

// === Build ===
const build = parallel(html_task, scss_task, js_task, img_task, bootstrapCSS, bootstrapJS, json_task);

// === Exports ===
exports.html_task = html_task;
exports.build = build;
exports.default = series(build, browserSync_task, watch_task);