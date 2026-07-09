# 🎞️ El Videoclub del Stream 🍿

Bienvenido a El Videoclub del Stream, una experiencia de alquiler de películas online que combina la nostalgia de los videoclubes de los 90 con una estética moderna, oscura y vibrante.

Este proyecto fue desarrollado como Proyecto Final Integrador para demostrar el dominio en el desarrollo web moderno, abarcando desde el diseño de interfaces responsivas hasta la implementación de lógica compleja en el lado del cliente.

## 🚀 Ver Demo Live

https://matparente.github.io/el-videoclub-del-stream-final/index.html

## 🛠️ Stack Tecnológico

- Frontend: HTML5, CSS3 (Flexbox/Grid), Bootstrap 5.

- Lógica: JavaScript (ES6+).

- Almacenamiento: LocalStorage API.

- Integraciones: Fetch API, Formspree (AJAX).

- Recursos: Remix Icons, Google Fonts.

## 💡 Características Técnicas (Rúbrica Final)

Este proyecto cumple con los requisitos avanzados de manipulación del DOM y lógica asincrónica:

- Dinamismo vía Fetch API: Consumo de datos asincrónico desde un archivo peliculas.json local para renderizar el catálogo completo sin recargar la página.

- Manipulación del DOM: Generación programática de tarjetas (cards) responsivas y actualización en tiempo real de la interfaz (contador del carrito, mensajes de error).

- Persistencia de Datos: Implementación de carrito de compras funcional con localStorage, permitiendo que la selección del usuario se mantenga intacta aunque recargue el navegador.

- Lógica de Negocio: Sistema de suscripciones autoexclusivo (validación de estados para evitar duplicidad de planes) y cálculo de totales en tiempo real mediante métodos de arrays (reduce, filter).

- Validación de Formularios: Sistema de validación de entradas robusto (Regex para e-mail, campos requeridos) y envío asincrónico por AJAX para mejorar la experiencia de usuario, evitando recargas innecesarias.

## 📱 Diseño Responsivo

El sitio garantiza una experiencia perfecta en todos los dispositivos:

- Mobile: Hasta 734px.

- Tablet: 735px a 1068px.

- Desktop: 1069px en adelante.

## 📂 Estructura del Proyecto

La arquitectura del proyecto está organizada para separar responsabilidades y facilitar la escalabilidad:

Plaintext
ENTREGA FINAL/
├── css/
│   └── styles.css          # Estilos globales y diseño responsive
├── images/                 # Recursos multimedia y activos visuales
├── js/
│   └── script.js           # Lógica interactiva (DOM, Fetch, Carrito, Validación)
├── carrito.html            # Resumen de compras y gestión de cantidades
├── catalogo.html           # Grilla dinámica de películas
├── contacto.html           # Formulario de contacto validado
├── gracias.html            # Página de confirmación
├── index.html              # Landing page principal
├── peliculas.json          # Base de datos local (catálogo y planes)
└── README.md               # Documentación del proyecto

## 👨‍💻 Autor

Matias Parente - Desarrollador Full Stack en proceso - GitHub: matparente

## 📄 Licencia

Este proyecto es para fines educativos y de portfolio. No tiene fines comerciales. Los logos y nombres de películas mencionados son propiedad de sus respectivos dueños.