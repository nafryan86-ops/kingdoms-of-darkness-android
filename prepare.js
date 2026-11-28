// يجهّز مجلد www: ينسخ اللعبة ومكتبة الرسوم (three.js r128) والأيقونات
const fs = require('fs'), path = require('path');
const fail = m => { console.error('\n❌ ' + m + '\n'); process.exit(1); };

if (!fs.existsSync('index.html')) fail('ملف index.html غير موجود بجانب هذا الملف');
const html = fs.readFileSync('index.html', 'utf8');
if (!html.includes('src="three.min.js"')) fail('index.html لا يشير إلى three.min.js المحلي');

fs.rmSync('www', { recursive: true, force: true });
fs.mkdirSync('www', { recursive: true });
fs.copyFileSync('index.html', path.join('www', 'index.html'));

// 1) نسخة يدوية بجانب index.html لها الأولوية، 2) وإلا الحزمة الرسمية three@0.128.0 من npm
const manual = 'three.min.js';
const fromNpm = path.join('node_modules', 'three', 'build', 'three.min.js');
const src = fs.existsSync(manual) ? manual : fs.existsSync(fromNpm) ? fromNpm : null;
if (!src) fail('لم أجد three.min.js. شغّل "npm install" أولاً، أو ضع الملف three.min.js بجانب index.html');
fs.copyFileSync(src, path.join('www', 'three.min.js'));

const buf = fs.readFileSync(path.join('www', 'three.min.js'));
if (buf.length < 200000) fail('three.min.js صغير جداً (' + buf.length + ' بايت): غالباً ليس المكتبة الصحيحة');
if (buf.toString('utf8', 0, 300).trim().startsWith('<')) fail('three.min.js يبدو صفحة ويب وليس مكتبة');

// الأيقونات لأداة @capacitor/assets
if (fs.existsSync('icon.png')) {
  fs.mkdirSync('assets', { recursive: true });
  fs.copyFileSync('icon.png', path.join('assets', 'icon.png'));
  if (fs.existsSync('splash.png')) fs.copyFileSync('splash.png', path.join('assets', 'splash.png'));
}

console.log('✅ www جاهز:');
for (const f of fs.readdirSync('www')) console.log('   www/' + f + '  (' + fs.statSync(path.join('www', f)).size + ' بايت)');
console.log('   مصدر three.js: ' + src);
