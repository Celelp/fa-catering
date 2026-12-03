# FA · Sabores que reúnen momentos

Web de Agustín Arias, Profesional Gastronómico. Catering para eventos en Salta: copetín, perniles, arrollado, panes brioche y cheesecakes. Pedidos por WhatsApp.

Dirección principal: https://fa-catering.pages.dev/

## Estructura

```
index.html                 Página única (HTML)
assets/
  css/estilos.css          Estilos de toda la página
  js/main.js               Interacciones: calculadora de pernil, armador de pedidos, links de WhatsApp, visor de certificados
  img/
    productos/             Fotos de productos
    certificados/          Certificados (versiones sin DNI)
    marca/                 Logo e imagen para compartir en redes (vista previa de WhatsApp)
  iconos/                  Ícono del navegador y de la pantalla de inicio
robots.txt, sitemap.xml    Para buscadores (tienen que quedar en la raíz)
.nojekyll                  Necesario para la copia en GitHub Pages
```

Los íconos que se repiten (WhatsApp, flecha, reloj) están definidos una sola vez al principio de `index.html`, dentro de un `<svg>` oculto, y se usan con `<svg><use href="#i-whatsapp"/></svg>`.

## Cómo publicar

Es un sitio estático, sin pasos de compilación. Cada cambio que se sube a la rama `main` se publica solo en Cloudflare Pages (y en la copia de GitHub Pages).

Si cambia la dirección principal, hay que actualizarla en `index.html` (canonical, `og:image` y datos estructurados), `robots.txt` y `sitemap.xml`.
