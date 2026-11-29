// CI'da `npx cap add android` sonrası çalışır: Mini Puantaj, Teslim Formu ve Sipariş Hazırlama ile veri paylaşımı için
// PuantajProvider'ı Android projesine ekler.
const fs = require('fs');
const path = require('path');

const kok = path.join(__dirname, '..');
const javaDir = path.join(kok, 'android/app/src/main/java/com/deenizacar/personel');
fs.copyFileSync(path.join(kok, 'android-ek/PuantajProvider.java'), path.join(javaDir, 'PuantajProvider.java'));

const mf = path.join(kok, 'android/app/src/main/AndroidManifest.xml');
let s = fs.readFileSync(mf, 'utf8');
if (!s.includes('PuantajProvider')) {
  s = s.replace('<application', `<queries>
        <package android:name="com.deenizacar.minipuantaj2" />
        <package android:name="com.deenizacar.teslimformu" />
        <package android:name="com.deenizacar.siparishazirlama" />
    </queries>

    <application`);
  s = s.replace('</application>', `    <provider
            android:name=".PuantajProvider"
            android:authorities="com.deenizacar.personel.puantaj"
            android:exported="true" />
    </application>`);
  fs.writeFileSync(mf, s);
}
if (!s.includes('PuantajProvider') || !s.includes('<queries>')) throw new Error('Manifest güncellenemedi');
console.log('PuantajProvider eklendi');
