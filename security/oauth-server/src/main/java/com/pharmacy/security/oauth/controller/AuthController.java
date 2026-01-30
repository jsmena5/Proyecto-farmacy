package com.pharmacy.security.oauth.controller;

import org.springframework.http.MediaType;
import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.ResponseBody;

@Controller
public class AuthController {

    @GetMapping(value = "/oauth/login", produces = MediaType.TEXT_HTML_VALUE)
    @ResponseBody
    public String loginPage() {
        // HTML simple, limpio y profesional (sin dependencias extra)
        return """
            <!doctype html>
            <html lang="es">
            <head>
              <meta charset="utf-8"/>
              <meta name="viewport" content="width=device-width, initial-scale=1"/>
              <title>Pharmacy Manager | Sign in</title>
              <style>
                body{margin:0;font-family:system-ui,-apple-system,Segoe UI,Roboto,Ubuntu,Cantarell,Noto Sans,sans-serif;
                     background:linear-gradient(135deg,#0ea5e9,#1e3a8a);min-height:100vh;display:grid;place-items:center;padding:24px;}
                .card{width:min(560px,100%);background:#fff;border-radius:18px;padding:28px;box-shadow:0 20px 60px rgba(0,0,0,.25)}
                h1{margin:0 0 6px;font-size:28px}
                p{margin:0;color:rgba(0,0,0,.65)}
                .box{border:1px solid rgba(0,0,0,.08);border-radius:14px;padding:16px;margin-top:16px;background:rgba(15,23,42,.02)}
                label{display:block;margin-top:14px;font-weight:700}
                input{width:100%;height:46px;border-radius:12px;border:1px solid rgba(0,0,0,.15);padding:0 12px;font-size:14px;outline:none}
                button{margin-top:18px;width:100%;height:46px;border-radius:12px;border:none;background:#111827;color:#fff;font-weight:800;cursor:pointer}
                .hint{margin-top:12px;font-size:12px;color:rgba(0,0,0,.6)}
                .err{margin-top:12px;padding:10px 12px;border-radius:12px;background:#fee2e2;color:#991b1b;font-weight:700;display:none}
              </style>
            </head>
            <body>
              <div class="card">
                <h1>Pharmacy Manager</h1>
                <p>Inicia sesión para continuar (OAuth2 Authorization Server).</p>

                <div class="box">
                  <div style="font-weight:800;margin-bottom:6px">Acceso seguro</div>
                  <div style="font-size:14px;color:rgba(0,0,0,.7);line-height:1.4">
                    Autentícate con tu usuario del sistema. Luego volverás automáticamente al aplicativo.
                  </div>
                </div>

                <div id="err" class="err">Credenciales inválidas. Intenta nuevamente.</div>

                <form method="post" action="/oauth/login">
                  <label>Username</label>
                  <input name="username" autocomplete="username" />

                  <label>Password</label>
                  <input name="password" type="password" autocomplete="current-password" />

                  <button type="submit">Sign in</button>
                </form>

                <div class="hint">* Usuario de prueba: <b>admin</b></div>
              </div>

              <script>
                // Si Spring agrega ?error, mostramos el mensaje.
                const params = new URLSearchParams(location.search);
                if (params.get("error") !== null) {
                  document.getElementById("err").style.display = "block";
                }
              </script>
            </body>
            </html>
        """;
    }
}