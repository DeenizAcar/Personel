package com.deenizacar.personel;

import android.content.ContentProvider;
import android.content.ContentValues;
import android.content.Context;
import android.content.SharedPreferences;
import android.content.pm.PackageInfo;
import android.content.pm.PackageManager;
import android.content.pm.Signature;
import android.database.Cursor;
import android.database.MatrixCursor;
import android.net.Uri;
import android.os.Binder;
import android.os.Build;
import android.os.Process;

import java.security.MessageDigest;

/**
 * Personel listesini Mini Puantaj uygulamasıyla paylaşır.
 * Sadece paket adı ve imza sertifikası eşleşen Mini Puantaj okuyabilir.
 * Veri, uygulamanın JS tarafında Capacitor Preferences ile yazılan
 * "puantaj_personel" anahtarından (SharedPreferences "CapacitorStorage") okunur.
 *
 * content://com.deenizacar.personel.puantaj/personel  ->  tek satır, tek kolon: json
 */
public class PuantajProvider extends ContentProvider {

    private static final String IZINLI_PAKET = "com.deenizacar.minipuantaj2";
    private static final String IZINLI_SHA256 =
            "875baa2545bb1334b036629c2c528b7a2ceb922f3f1a8658116f5df2d29ae845";

    @Override
    public boolean onCreate() { return true; }

    @Override
    public Cursor query(Uri uri, String[] projection, String selection, String[] selectionArgs, String sortOrder) {
        yetkiKontrol();
        SharedPreferences sp = getContext().getSharedPreferences("CapacitorStorage", Context.MODE_PRIVATE);
        String json = sp.getString("puantaj_personel", null);
        MatrixCursor c = new MatrixCursor(new String[] { "json" });
        c.addRow(new Object[] { json });
        return c;
    }

    private void yetkiKontrol() {
        int uid = Binder.getCallingUid();
        if (uid == Process.myUid()) return;
        PackageManager pm = getContext().getPackageManager();
        String[] paketler = pm.getPackagesForUid(uid);
        if (paketler != null) {
            for (String p : paketler) {
                if (IZINLI_PAKET.equals(p) && sertifikaDogru(pm, p)) return;
            }
        }
        throw new SecurityException("Bu veriye erişim izni yok");
    }

    @SuppressWarnings("deprecation")
    private boolean sertifikaDogru(PackageManager pm, String paket) {
        try {
            Signature[] imzalar;
            if (Build.VERSION.SDK_INT >= 28) {
                PackageInfo pi = pm.getPackageInfo(paket, PackageManager.GET_SIGNING_CERTIFICATES);
                if (pi.signingInfo == null) return false;
                imzalar = pi.signingInfo.hasMultipleSigners()
                        ? pi.signingInfo.getApkContentsSigners()
                        : pi.signingInfo.getSigningCertificateHistory();
            } else {
                imzalar = pm.getPackageInfo(paket, PackageManager.GET_SIGNATURES).signatures;
            }
            if (imzalar == null) return false;
            MessageDigest md = MessageDigest.getInstance("SHA-256");
            for (Signature s : imzalar) {
                byte[] h = md.digest(s.toByteArray());
                StringBuilder sb = new StringBuilder();
                for (byte b : h) sb.append(String.format("%02x", b));
                if (IZINLI_SHA256.equals(sb.toString())) return true;
            }
        } catch (Exception e) { /* izin yok */ }
        return false;
    }

    @Override public String getType(Uri uri) { return "vnd.android.cursor.item/vnd.deenizacar.personel"; }
    @Override public Uri insert(Uri uri, ContentValues values) { throw new UnsupportedOperationException(); }
    @Override public int delete(Uri uri, String s, String[] a) { throw new UnsupportedOperationException(); }
    @Override public int update(Uri uri, ContentValues v, String s, String[] a) { throw new UnsupportedOperationException(); }
}
