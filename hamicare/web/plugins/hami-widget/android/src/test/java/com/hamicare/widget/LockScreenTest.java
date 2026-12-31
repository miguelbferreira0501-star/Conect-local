package com.hamicare.widget;

import static org.junit.Assert.*;

import android.app.AlarmManager;
import android.app.Notification;
import android.app.NotificationManager;
import android.app.WallpaperManager;
import android.content.Context;
import android.content.Intent;
import android.graphics.Bitmap;
import android.util.Base64;

import org.json.JSONArray;
import org.json.JSONObject;
import org.junit.Before;
import org.junit.Test;
import org.junit.runner.RunWith;
import org.robolectric.RobolectricTestRunner;
import org.robolectric.RuntimeEnvironment;
import org.robolectric.Shadows;
import org.robolectric.annotation.Config;

import java.io.ByteArrayOutputStream;

@RunWith(RobolectricTestRunner.class)
@Config(sdk = { 26, 34 })
public class LockScreenTest {

    private Context c;
    private NotificationManager nm;

    private static String img(int w, int h) {
        ByteArrayOutputStream o = new ByteArrayOutputStream();
        Bitmap.createBitmap(w, h, Bitmap.Config.ARGB_8888).compress(Bitmap.CompressFormat.PNG, 90, o);
        return Base64.encodeToString(o.toByteArray(), Base64.NO_WRAP);
    }

    private static JSONObject pedido() throws Exception {
        JSONObject f = new JSONObject();
        for (String k : new String[] { "manha", "tarde", "noite" }) f.put(k, new JSONArray().put("frase"));
        return new JSONObject().put("name", "Pudim").put("falas", f).put("rosto", img(8, 8))
            .put("cartaoDia", img(20, 10)).put("cartaoNoite", img(20, 10)).put("paredeDia", img(108, 240)).put("paredeNoite", img(108, 240));
    }

    @Before
    public void antes() {
        c = RuntimeEnvironment.getApplication();
        nm = (NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE);
    }

    private Notification cartao() {
        return nm.getActiveNotifications().length == 0 ? null : nm.getActiveNotifications()[0].getNotification();
    }

    @Test
    public void ligaEDesligaOCartao() throws Exception {
        assertTrue(LockScreen.set(c, pedido().put("card", true)));
        Notification n = cartao();
        assertNotNull(n);
        assertEquals("Pudim", n.extras.getString(Notification.EXTRA_TITLE));
        assertEquals("frase", n.extras.getString(Notification.EXTRA_TEXT));
        assertEquals(Notification.VISIBILITY_PUBLIC, n.visibility);
        assertTrue((n.flags & Notification.FLAG_ONGOING_EVENT) != 0);
        assertNull(nm.getNotificationChannel("lumbi_tela").getSound());
        AlarmManager am = (AlarmManager) c.getSystemService(Context.ALARM_SERVICE);
        assertEquals(1, Shadows.shadowOf(am).getScheduledAlarms().size());

        LockScreen.set(c, new JSONObject().put("card", false));
        assertNull(cartao());
        assertEquals(0, Shadows.shadowOf(am).getScheduledAlarms().size());
    }

    @Test
    public void dispensadoSoVoltaAmanha() throws Exception {
        LockScreen.set(c, pedido().put("card", true));
        nm.cancelAll();
        manda("com.hamicare.widget.TELA_GONE");
        manda("com.hamicare.widget.TELA_TICK");
        assertNull(cartao());
        assertTrue(LockScreen.cardOn(c));
        // no dia seguinte ele volta sozinho
        LockScreen.prefs(c).edit().putInt("goneDay", LockScreen.prefs(c).getInt("goneDay", 0) - 1).commit();
        manda("com.hamicare.widget.TELA_TICK");
        assertNotNull(cartao());
        // terceira vez seguida: desliga
        LockScreen.prefs(c).edit().putInt("gone", 2).commit();
        manda("com.hamicare.widget.TELA_GONE");
        assertFalse(LockScreen.cardOn(c));
    }

    @Test
    public void nuncaMexeNaFotoQueAPessoaEscolheu() throws Exception {
        assertTrue(LockScreen.set(c, pedido().put("wall", true)));
        assertTrue(LockScreen.wallIsOurs(c));
        WallpaperManager m = WallpaperManager.getInstance(c);
        m.setBitmap(Bitmap.createBitmap(4, 4, Bitmap.Config.ARGB_8888), null, true, WallpaperManager.FLAG_LOCK);
        int dela = m.getWallpaperId(WallpaperManager.FLAG_LOCK);
        assertFalse(LockScreen.wallIsOurs(c));
        LockScreen.set(c, pedido());
        manda("com.hamicare.widget.TELA_TICK");
        LockScreen.set(c, new JSONObject().put("wall", false));
        assertEquals(dela, m.getWallpaperId(WallpaperManager.FLAG_LOCK));
    }

    @Test
    public void trocaOCenarioNaViradaDoDia() throws Exception {
        LockScreen.set(c, pedido().put("wall", true));
        WallpaperManager m = WallpaperManager.getInstance(c);
        int antes = m.getWallpaperId(WallpaperManager.FLAG_LOCK);
        manda("com.hamicare.widget.TELA_TICK");
        assertEquals(antes, m.getWallpaperId(WallpaperManager.FLAG_LOCK));
        // faz de conta que o cenário de agora é o da outra parte do dia
        LockScreen.prefs(c).edit().putBoolean("wallNight", !LockScreen.prefs(c).getBoolean("wallNight", false)).commit();
        manda("com.hamicare.widget.TELA_TICK");
        assertNotEquals(antes, m.getWallpaperId(WallpaperManager.FLAG_LOCK));
        assertTrue(LockScreen.wallIsOurs(c));
    }

    private void manda(String acao) throws Exception {
        new LockScreen().trata(c, acao);
    }
}
