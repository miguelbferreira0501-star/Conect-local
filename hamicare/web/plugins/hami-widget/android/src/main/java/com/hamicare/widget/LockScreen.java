package com.hamicare.widget;

import android.app.AlarmManager;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.WallpaperManager;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.graphics.Canvas;
import android.graphics.Paint;
import android.graphics.Point;
import android.graphics.Rect;
import android.os.Build;
import android.util.Base64;
import android.view.Display;
import android.hardware.display.DisplayManager;

import androidx.core.app.NotificationCompat;
import androidx.core.app.NotificationManagerCompat;

import org.json.JSONArray;
import org.json.JSONObject;

import java.io.File;
import java.io.FileOutputStream;
import java.util.Calendar;

/**
 * O Lumbi na tela de bloqueio, só para quem ligou no app:
 *  - cartão: uma notificação fixa e sem som, com o retrato dele e uma frase que muda de manhã, à tarde e à noite;
 *  - papel de parede: o Lumbi no quintal, só na tela de bloqueio, de dia (5 h) e de noite (18 h).
 * Nada pessoal aparece aqui (nem nome da pessoa, humor, missões ou ciclo). Não há anúncio nem oferta.
 * Um alarme sem precisão (não acorda o celular) troca a frase e o cenário com o app fechado.
 */
public class LockScreen extends BroadcastReceiver {

    private static final String PREFS = "lumbi_tela";
    private static final String CHANNEL = "lumbi_tela";
    private static final String TAG = "lumbi_tela";
    private static final int ID = 7301;
    private static final String TICK = "com.hamicare.widget.TELA_TICK";
    private static final String GONE = "com.hamicare.widget.TELA_GONE";
    /** Dispensou o cartão este tanto de dias seguidos: desliga sozinho, sem insistir. */
    private static final int MAX_GONE = 3;
    private static final int[] HOURS = { 5, 12, 18 };

    static SharedPreferences prefs(Context c) {
        return c.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
    }

    // ---------- pedidos do app ----------

    /** Liga/desliga e guarda nome, frases e imagens. Devolve false se o celular não deixou. */
    static synchronized boolean set(Context c, JSONObject o) throws Exception {
        SharedPreferences.Editor e = prefs(c).edit();
        if (o.has("name")) e.putString("name", o.getString("name"));
        if (o.has("falas")) e.putString("falas", o.getJSONObject("falas").toString());
        for (String k : new String[] { "rosto", "cartaoDia", "cartaoNoite", "paredeDia", "paredeNoite" }) {
            if (o.has(k)) save(c, k, o.getString(k));
        }
        if (o.has("card")) e.putBoolean("card", o.getBoolean("card")).putInt("gone", 0).putInt("goneDay", -1);
        e.commit();

        boolean ok = true;
        if (o.has("wall")) {
            if (o.getBoolean("wall")) {
                ok = applyWall(c);
            } else {
                removeWall(c);
            }
        } else if (o.has("paredeDia") && wallIsOurs(c)) {
            applyWall(c);
        }
        if (prefs(c).getBoolean("card", false)) {
            boolean shown = showCard(c);
            if (o.optBoolean("card", false)) ok = shown;
        } else {
            NotificationManagerCompat.from(c).cancel(TAG, ID);
        }
        schedule(c);
        return ok;
    }

    static boolean cardOn(Context c) {
        return prefs(c).getBoolean("card", false);
    }

    /** Notificações do Lumbi (ou este cartão) desligadas nas configurações do celular. */
    static boolean blocked(Context c) {
        if (!NotificationManagerCompat.from(c).areNotificationsEnabled()) return true;
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.O) return false;
        NotificationManager m = (NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE);
        NotificationChannel ch = m.getNotificationChannel(CHANNEL);
        return ch != null && ch.getImportance() == NotificationManager.IMPORTANCE_NONE;
    }

    // ---------- cartão ----------

    private static boolean showCard(Context c) {
        if (blocked(c)) return false;
        SharedPreferences p = prefs(c);
        // dispensou hoje: só volta amanhã
        if (p.getInt("goneDay", -1) == today()) return true;
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            NotificationChannel ch = new NotificationChannel(CHANNEL, "Lumbi na tela de bloqueio", NotificationManager.IMPORTANCE_DEFAULT);
            ch.setDescription("O cartão do Lumbi, sempre à vista e sem som.");
            ch.setSound(null, null);
            ch.enableVibration(false);
            ch.enableLights(false);
            ch.setShowBadge(false);
            ch.setLockscreenVisibility(Notification.VISIBILITY_PUBLIC);
            ((NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE)).createNotificationChannel(ch);
        }
        String line = line(c);
        int icon = c.getResources().getIdentifier("ic_stat_lumbi", "drawable", c.getPackageName());
        NotificationCompat.Builder b = new NotificationCompat.Builder(c, CHANNEL)
            .setSmallIcon(icon != 0 ? icon : c.getApplicationInfo().icon)
            .setColor(0xFFFF6F91)
            .setContentTitle(p.getString("name", "Lumbi"))
            .setContentText(line)
            .setContentIntent(LumbiWidget.openApp(c))
            .setDeleteIntent(self(c, GONE, 2))
            .setVisibility(NotificationCompat.VISIBILITY_PUBLIC)
            .setPriority(NotificationCompat.PRIORITY_DEFAULT)
            .setCategory(NotificationCompat.CATEGORY_STATUS)
            .setOngoing(true)
            .setOnlyAlertOnce(true)
            .setSilent(false)
            .setSound(null)
            .setShowWhen(false)
            .setLocalOnly(true);
        Bitmap face = load(c, "rosto");
        if (face != null) b.setLargeIcon(face);
        Bitmap scene = load(c, night() ? "cartaoNoite" : "cartaoDia");
        if (scene != null) {
            b.setStyle(new NotificationCompat.BigPictureStyle().bigPicture(scene).setSummaryText(line));
        }
        try {
            NotificationManagerCompat.from(c).notify(TAG, ID, b.build());
            return true;
        } catch (SecurityException denied) {
            return false;
        }
    }

    /** A frase do momento: a mesma conta do app (src/data/falasTela.ts). */
    private static String line(Context c) {
        try {
            int h = hour();
            String k = h >= 5 && h < 12 ? "manha" : h >= 12 && h < 18 ? "tarde" : "noite";
            JSONArray a = new JSONObject(prefs(c).getString("falas", "{}")).getJSONArray(k);
            return a.getString(today() % a.length());
        } catch (Exception e) {
            return "Tô aqui com você.";
        }
    }

    // ---------- papel de parede ----------

    private static WallpaperManager wm(Context c) {
        return WallpaperManager.getInstance(c);
    }

    /** Ainda é o nosso? Se a pessoa trocou a foto da tela de bloqueio, nunca mexemos nela. */
    static boolean wallIsOurs(Context c) {
        int id = prefs(c).getInt("wallId", 0);
        try {
            return id > 0 && wm(c).getWallpaperId(WallpaperManager.FLAG_LOCK) == id;
        } catch (Exception e) {
            return false;
        }
    }

    private static boolean applyWall(Context c) {
        try {
            WallpaperManager m = wm(c);
            if (!m.isWallpaperSupported() || !m.isSetWallpaperAllowed()) return false;
            boolean night = night();
            Bitmap art = load(c, night ? "paredeNoite" : "paredeDia");
            if (art == null) return false;
            Bitmap fit = fit(c, art);
            int id = m.setBitmap(fit, null, true, WallpaperManager.FLAG_LOCK);
            if (id <= 0) return false;
            // o número que o sistema guarda para a tela de bloqueio (é com ele que sabemos se ainda é o nosso)
            int now = m.getWallpaperId(WallpaperManager.FLAG_LOCK);
            if (now > 0) id = now;
            prefs(c).edit().putInt("wallId", id).putBoolean("wallNight", night).commit();
            return true;
        } catch (Exception e) {
            return false;
        }
    }

    private static void removeWall(Context c) {
        try {
            if (wallIsOurs(c)) wm(c).clear(WallpaperManager.FLAG_LOCK);
        } catch (Exception ignored) {
            // o celular não deixou: a pessoa troca nas configurações
        }
        prefs(c).edit().putInt("wallId", 0).commit();
    }

    /** Enche a tela deste celular sem esticar (corta as sobras; em cima corta mais, que é só céu). */
    private static Bitmap fit(Context c, Bitmap art) {
        Point s = new Point();
        Display d = ((DisplayManager) c.getSystemService(Context.DISPLAY_SERVICE)).getDisplay(Display.DEFAULT_DISPLAY);
        d.getRealSize(s);
        int w = Math.min(s.x, s.y), h = Math.max(s.x, s.y);
        if (w <= 0 || h <= 0) return art;
        float k = Math.max((float) w / art.getWidth(), (float) h / art.getHeight());
        int sw = Math.min(art.getWidth(), Math.round(w / k)), sh = Math.min(art.getHeight(), Math.round(h / k));
        int x = (art.getWidth() - sw) / 2, y = Math.round((art.getHeight() - sh) * 0.6f);
        Bitmap out = Bitmap.createBitmap(w, h, Bitmap.Config.ARGB_8888);
        new Canvas(out).drawBitmap(art, new Rect(x, y, x + sw, y + sh), new Rect(0, 0, w, h), new Paint(Paint.FILTER_BITMAP_FLAG));
        return out;
    }

    // ---------- com o app fechado ----------

    @Override
    public void onReceive(Context c, Intent intent) {
        final Context app = c.getApplicationContext();
        final String action = intent.getAction() == null ? "" : intent.getAction();
        final PendingResult pending = goAsync();
        new Thread(() -> {
            try {
                trata(app, action);
            } catch (Exception ignored) {
                // nunca derruba o app por causa do cartão
            } finally {
                pending.finish();
            }
        }).start();
    }

    void trata(Context c, String action) {
        if (GONE.equals(action)) gone(c);
        else tick(c);
    }

    /** A pessoa tirou o cartão: respeita por hoje e, na terceira vez seguida, desliga. */
    private static synchronized void gone(Context c) {
        SharedPreferences p = prefs(c);
        int day = today();
        int n = p.getInt("goneDay", -1) == day - 1 ? p.getInt("gone", 0) + 1 : 1;
        SharedPreferences.Editor e = p.edit().putInt("goneDay", day).putInt("gone", n);
        if (n >= MAX_GONE) e.putBoolean("card", false);
        e.commit();
    }

    private static synchronized void tick(Context c) {
        if (prefs(c).getBoolean("card", false)) showCard(c);
        if (prefs(c).getInt("wallId", 0) > 0) {
            if (!wallIsOurs(c)) prefs(c).edit().putInt("wallId", 0).commit();
            else if (prefs(c).getBoolean("wallNight", false) != night()) applyWall(c);
        }
        schedule(c);
    }

    private static void schedule(Context c) {
        AlarmManager m = (AlarmManager) c.getSystemService(Context.ALARM_SERVICE);
        PendingIntent pi = self(c, TICK, 1);
        m.cancel(pi);
        if (!prefs(c).getBoolean("card", false) && prefs(c).getInt("wallId", 0) <= 0) return;
        Calendar next = Calendar.getInstance();
        int now = next.get(Calendar.HOUR_OF_DAY), at = -1;
        for (int h : HOURS) if (h > now && at < 0) at = h;
        if (at < 0) {
            next.add(Calendar.DAY_OF_YEAR, 1);
            at = HOURS[0];
        }
        next.set(Calendar.HOUR_OF_DAY, at);
        next.set(Calendar.MINUTE, 2);
        next.set(Calendar.SECOND, 0);
        m.set(AlarmManager.RTC, next.getTimeInMillis(), pi);
    }

    // ---------- ajudas ----------

    private static PendingIntent self(Context c, String action, int code) {
        return PendingIntent.getBroadcast(c, code, new Intent(c, LockScreen.class).setAction(action), PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }

    private static int hour() {
        return Calendar.getInstance().get(Calendar.HOUR_OF_DAY);
    }

    private static boolean night() {
        int h = hour();
        return h >= 18 || h < 5;
    }

    /** Número do dia no fuso do celular. */
    private static int today() {
        long t = System.currentTimeMillis();
        return (int) ((t + java.util.TimeZone.getDefault().getOffset(t)) / 86_400_000L);
    }

    private static File file(Context c, String k) {
        return new File(c.getFilesDir(), "lumbi_tela_" + k);
    }

    private static void save(Context c, String k, String base64) throws Exception {
        try (FileOutputStream o = new FileOutputStream(file(c, k))) {
            o.write(Base64.decode(base64, Base64.DEFAULT));
        }
    }

    private static Bitmap load(Context c, String k) {
        return BitmapFactory.decodeFile(file(c, k).getPath());
    }
}
