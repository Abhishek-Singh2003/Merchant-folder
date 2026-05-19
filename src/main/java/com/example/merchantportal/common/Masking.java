package com.example.merchantportal.common;

public final class Masking {
    private Masking() {
    }

    public static String pan(String pan) {
        if (pan == null || pan.length() < 6) {
            return "****";
        }
        return pan.substring(0, 2) + "******" + pan.substring(pan.length() - 2);
    }

    public static String vpa(String vpa) {
        if (vpa == null || !vpa.contains("@")) {
            return "****";
        }
        String[] parts = vpa.split("@", 2);
        return parts[0].charAt(0) + "***@" + parts[1];
    }
}
