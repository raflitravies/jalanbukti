package com.jalanbukti.shared.mail;

import org.springframework.web.util.HtmlUtils;

public final class EmailTemplates {

    private EmailTemplates() {}

    private static final String LAYOUT = """
            <!DOCTYPE html>
            <html lang="id"><body style="margin:0;padding:0;background:#F4F6FA;font-family:Arial,Helvetica,sans-serif;color:#1A1C1F;">
            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#F4F6FA;padding:24px 0;"><tr><td align="center">
            <table role="presentation" width="560" cellpadding="0" cellspacing="0" style="max-width:560px;width:100%;background:#FFFFFF;border:1px solid #D5DCE8;border-radius:16px;overflow:hidden;">
            <tr><td style="background:#002A54;padding:20px 28px;color:#FFFFFF;font-size:20px;font-weight:700;">Pantau Publik</td></tr>
            <tr><td style="padding:28px;">
            <h1 style="margin:0 0 12px;font-size:20px;color:#002A54;">{{HEADING}}</h1>
            <p style="margin:0 0 8px;font-size:15px;line-height:22px;">Halo {{NAME}},</p>
            <p style="margin:0 0 20px;font-size:15px;line-height:22px;color:#43474F;">{{BODY}}</p>
            {{BUTTON}}
            <p style="margin:24px 0 0;font-size:12px;line-height:18px;color:#737780;">{{FOOTER}}</p>
            </td></tr></table>
            </td></tr></table></body></html>
            """;

    public static String layout(
            String heading, String name, String body, String buttonLabel, String buttonUrl, String footer) {
        String button = "";
        if (buttonLabel != null && buttonUrl != null) {
            button = "<p style=\"margin:0 0 8px;\"><a href=\"" + HtmlUtils.htmlEscape(buttonUrl)
                    + "\" style=\"display:inline-block;background:#002A54;color:#FFFFFF;text-decoration:none;"
                    + "padding:12px 24px;border-radius:999px;font-size:15px;font-weight:700;\">"
                    + HtmlUtils.htmlEscape(buttonLabel) + "</a></p>"
                    + "<p style=\"margin:8px 0 0;font-size:12px;line-height:18px;color:#737780;word-break:break-all;\">"
                    + "Jika tombol tidak berfungsi, salin tautan ini ke browser: "
                    + HtmlUtils.htmlEscape(buttonUrl) + "</p>";
        }
        return LAYOUT
                .replace("{{HEADING}}", HtmlUtils.htmlEscape(heading))
                .replace("{{NAME}}", HtmlUtils.htmlEscape(name == null ? "" : name))
                .replace("{{BODY}}", HtmlUtils.htmlEscape(body).replace("\n", "<br>"))
                .replace("{{BUTTON}}", button)
                .replace("{{FOOTER}}", HtmlUtils.htmlEscape(footer == null ? "" : footer));
    }
}