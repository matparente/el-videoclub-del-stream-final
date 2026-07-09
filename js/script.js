/**
 * EL VIDEOCLUB DEL STREAM - CEREBRO JAVASCRIPT
 * Proyecto Final Integrador
 * * Este archivo maneja toda la interactividad solicitada en las rúbricas:
 * 1. Fetch API para cargar pelis de un JSON local (peliculas.json).
 * 2. Manipulación del DOM para renderizar tarjetas responsivas y dinámicas.
 * 3. Carrito con localStorage (persistencia), suma/resta de cantidades y eliminación.
 * 4. Validación de formularios y envío asincrónico por AJAX a Formspree.
 */

// Inicializamos el carrito obteniendo lo que esté guardado en localStorage o un array vacío si no hay nada
let carrito = JSON.parse(localStorage.getItem('evds_cart')) || [];

// Esperamos que el DOM esté completamente cargado antes de accionar
document.addEventListener('DOMContentLoaded', () => {
    // Inyectamos estilos extra que necesitamos para que las tarjetas dinámicas queden perfectas
    inyectarEstilosNecesarios();

    // Actualizamos el contador visual en el Menú de Navegación (Funciona para todas las páginas)
    actualizarContadorMenu();

    // 1. RUTA: Estamos en Catálogo (Renderizado dinámico de películas)
    if (document.getElementById('grid-terror') || document.getElementById('grid-familia') || document.getElementById('grid-apple')) {
        inicializarCatalogo();
    }

    // 2. RUTA: Estamos en Carrito (Manejo dinámico de tabla de compras)
    if (document.getElementById('cart-container')) {
        renderizarCarrito();
    }

    // 3. RUTA: Estamos en Contacto (Validación y envío seguro AJAX)
    if (document.querySelector('.form-contacto')) {
        inicializarContacto();
    }
});

/* ==========================================================================
   FASES DEL CATALOGO DINÁMICO (FETCH & DOM)
   ========================================================================== */

async function inicializarCatalogo() {
    // Consumimos datos asincrónicamente mediante Fetch API (Punto 7 de la consigna)
    const peliculas = await fetchPeliculas();
    
    if (peliculas.length === 0) {
        console.error("No se pudieron cargar las películas de la base de datos.");
        return;
    }

    // Filtramos las películas usando métodos avanzados de Arrays para colocarlas en sus respectivas categorías
    const terrorPelis = peliculas.filter(p => p.genero === "Terror");
    const familiaPelis = peliculas.filter(p => p.genero === "Familia");
    const applePelis = peliculas.filter(p => p.genero === "AppleTV");

    // Renderizamos cada grilla con manipulación dinámica del DOM
    renderGrid(terrorPelis, 'grid-terror');
    renderGrid(familiaPelis, 'grid-familia');
    renderGrid(applePelis, 'grid-apple');

    // Inicializamos el evento para el botón del "Estreno Destacado" (The Mandalorian)
    const btnDestacado = document.getElementById('btn-alquilar-destacado');
    if (btnDestacado) {
        btnDestacado.addEventListener('click', (e) => {
            e.preventDefault();
            agregarAlCarrito(1); // El ID de Mandalorian es 1 en nuestro JSON
        });
    }
}

// Función Fetch pura con promesas y manejo de errores (Punto 7)
async function fetchPeliculas() {
    try {
        const response = await fetch('peliculas.json');
        if (!response.ok) throw new Error("Error en la petición de datos.");
        return await response.json();
    } catch (error) {
        console.error("Hubo un error cargando el JSON de pelis:", error);
        return [];
    }
}

// Generamos tarjetas respetando tu CSS Grid original (Sin Bootstrap)
function renderGrid(peliculasArr, containerId) {
    const container = document.getElementById(containerId);
    if (!container) return;

    container.innerHTML = ''; // Limpiamos marcadores estáticos de HTML

    peliculasArr.forEach(peli => {
        const col = document.createElement('div');
        // ACÁ ESTÁ LA MAGIA: Le sacamos las clases de Bootstrap. 
        // Ahora tu CSS Grid de styles.css es el que manda 100% sobre este div.
        col.className = 'pelicula-grid-item'; 
        
        col.innerHTML = `
            <div class="card movie-card-dinamica h-100 bg-dark text-light border-0">
                <div class="position-relative overflow-hidden card-img-container shadow">
                    <img src="${peli.imagen}" class="card-img-top img-fluid" alt="${peli.titulo}">
                    <div class="card-hover-overlay d-flex flex-column justify-content-end p-2">
                        <span class="badge bg-danger align-self-start mb-1" style="background-color: var(--color-accent) !important; color: #000;">${peli.subgenero}</span>
                        
                    </div>
                </div>
                <div class="card-body d-flex flex-column p-2">
                    <h5 class="card-title text-truncate small mb-1" title="${peli.titulo}">${peli.titulo}</h5>
                    <div class="d-flex justify-content-between align-items-center mt-auto">
                        <span class="text-info font-monospace small" style="color: var(--color-accent) !important;">$${peli.precio}</span>
                        <button class="btn btn-sm btn-neon-add btn-agregar" data-id="${peli.id}" title="Alquilar Película">
                            <i class="ri-ticket-2-fill"></i> Alquilar
                        </button>
                    </div>
                </div>
            </div>
        `;
        
        container.appendChild(col);
    });

    // Escuchamos clics para añadir ítems al carrito
    container.querySelectorAll('.btn-agregar').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const peliId = parseInt(btn.getAttribute('data-id'));
            agregarAlCarrito(peliId);
        });
    });
}

/* ==========================================================================
   LÓGICA INTERNA DEL CARRITO (Punto 8 y 9)
   ========================================================================== */

async function agregarAlCarrito(id) {
    const peliculas = await fetchPeliculas();
    const peliSeleccionada = peliculas.find(p => p.id === id);

    if (!peliSeleccionada) return;

    // Buscamos si la película ya está en el carrito para no duplicar renglones
    const itemExistente = carrito.find(item => item.id === id);

    if (itemExistente) {
        itemExistente.cantidad++; // Incrementamos cantidad (Punto 9)
    } else {
        carrito.push({
            id: peliSeleccionada.id,
            titulo: peliSeleccionada.titulo,
            precio: peliSeleccionada.precio,
            imagen: peliSeleccionada.imagen,
            cantidad: 1
        });
    }

    guardarCarritoYActualizar();
    mostrarToast(`¡"${peliSeleccionada.titulo}" se sumó al carrito! 🍿`);
}

function guardarCarritoYActualizar() {
    // Persistencia mediante LocalStorage (Punto 8 de la consigna)
    localStorage.setItem('evds_cart', JSON.stringify(carrito));
    actualizarContadorMenu();
}

function actualizarContadorMenu() {
    // Buscamos el ítem Carrito en el menú para adosarle un número dinámico
    const menuItems = document.querySelectorAll('.nav-menu li a');
    menuItems.forEach(item => {
        if (item.getAttribute('href') === 'carrito.html') {
            // Contamos la suma total de cantidades de películas que hay en el carrito
            const totalItems = carrito.reduce((sum, item) => sum + item.cantidad, 0);
            item.innerHTML = totalItems > 0 
                ? `Carrito <span class="badge text-dark bg-info ms-1" style="background-color: var(--color-accent) !important;">${totalItems}</span>` 
                : 'Carrito';
        }
    });
}

/* ==========================================================================
   RENDERIZADO DE LA PÁGINA CARRITO (Edición, Cantidad y Totales)
   ========================================================================== */

function renderizarCarrito() {
    const container = document.getElementById('cart-container');
    if (!container) return;

    // Caso 1: Carrito vacío
    if (carrito.length === 0) {
        container.innerHTML = `
            <div class="contenedor-vacio-simple text-center py-5">
                <p class="fs-4 mb-4" style="color: var(--text-primary); opacity: 0.8;">No hay nada acá por ahora.</p>
                <a href="catalogo.html" class="link-volver-simple" style="text-decoration: none; color: var(--color-accent); font-weight: bold; text-transform: uppercase; letter-spacing: 1px;">Volver al catálogo</a>
            </div>
        `;
        return;
    }

    // Caso 2: Carrito con productos
    // Calculamos el costo total usando .reduce()
    const totalCompra = carrito.reduce((sum, item) => sum + (item.precio * item.cantidad), 0);

    let htmlCarrito = `
        <div class="row g-4 justify-content-center">
            <div class="col-lg-8">
                <div class="card bg-dark border-0 p-4 shadow" style="background-color: rgba(15, 15, 15, 0.85) !important; backdrop-filter: blur(10px); border: 1px solid rgba(255,255,255,0.05) !important;">
                    <h3 class="text-uppercase mb-4 text-neon-cyan" style="color: var(--color-accent); font-family: 'Orbitron', sans-serif;">Tu Alquiler Temporal</h3>
                    <div class="table-responsive">
                        <table class="table table-dark table-hover align-middle mb-0" style="background: transparent;">
                            <thead>
                                <tr style="border-bottom: 2px solid rgba(255,255,255,0.1);">
                                    <th scope="col" class="pb-3 text-secondary">Producto</th>
                                    <th scope="col" class="pb-3 text-secondary text-center">Cantidad</th>
                                    <th scope="col" class="pb-3 text-secondary text-end">Precio Un.</th>
                                    <th scope="col" class="pb-3 text-secondary text-end">Subtotal</th>
                                    <th scope="col" class="pb-3 text-secondary text-center">Quitar</th>
                                </tr>
                            </thead>
                            <tbody>
    `;

    carrito.forEach(item => {
        htmlCarrito += `
            <tr style="border-bottom: 1px solid rgba(255,255,255,0.05);">
                <td class="py-3">
                    <div class="d-flex align-items-center">
                        <img src="${item.imagen}" alt="${item.titulo}" class="rounded me-3 shadow" style="width: 50px; height: 70px; object-fit: cover;">
                        <div>
                            <h6 class="mb-0 text-white font-monospace text-truncate" style="max-width: 250px;">${item.titulo}</h6>
                        </div>
                    </div>
                </td>
                <td class="py-3 text-center">
                    <div class="btn-group btn-group-sm rounded shadow-sm overflow-hidden" role="group" style="border: 1px solid rgba(255,255,255,0.15);">
                        <button class="btn btn-dark text-light border-0 px-2 btn-restar" data-id="${item.id}" style="background-color: #222;">-</button>
                        <span class="btn btn-dark text-light border-0 px-3 disabled font-monospace" style="background-color: #151515;">${item.cantidad}</span>
                        <button class="btn btn-dark text-light border-0 px-2 btn-sumar" data-id="${item.id}" style="background-color: #222;">+</button>
                    </div>
                </td>
                <td class="py-3 text-end font-monospace text-secondary">$${item.precio}</td>
                <td class="py-3 text-end font-monospace text-white">$${item.precio * item.cantidad}</td>
                <td class="py-3 text-center">
                    <button class="btn btn-outline-danger btn-sm rounded-circle border-0 btn-eliminar" data-id="${item.id}" style="width: 32px; height: 32px; padding: 0;">
                        <i class="ri-delete-bin-line"></i>
                    </button>
                </td>
            </tr>
        `;
    });

    htmlCarrito += `
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
            
            <div class="col-lg-4">
                <div class="card bg-dark border-0 p-4 text-light h-100 d-flex flex-column" style="background-color: rgba(15, 15, 15, 0.85) !important; backdrop-filter: blur(10px); border: 1px solid rgba(255,255,255,0.05) !important;">
                    <h4 class="text-uppercase mb-4" style="font-family: 'Orbitron', sans-serif;">Detalle Pago</h4>
                    <div class="d-flex justify-content-between mb-3 border-bottom pb-3" style="border-color: rgba(255,255,255,0.05) !important;">
                        <span class="text-secondary">Subtotal general:</span>
                        <span class="font-monospace">$${totalCompra}</span>
                    </div>
                    <div class="d-flex justify-content-between mb-4">
                        <span class="fs-5 text-uppercase">Total Compra:</span>
                        <span class="fs-4 font-monospace text-info" style="color: var(--color-accent) !important; font-weight: bold;">$${totalCompra}</span>
                    </div>
                    
                    <button class="btn btn-lg w-100 mt-auto text-dark" id="btn-finalizar-compra" style="background-color: var(--color-accent); font-weight: bold; border-radius: 6px; letter-spacing: 1px;">
                        CONFIRMAR COMPRA 💳
                    </button>
                </div>
            </div>
        </div>
    `;

    container.innerHTML = htmlCarrito;

    // Asignamos la lógica interactiva a los botones de cantidades y eliminación
    container.querySelectorAll('.btn-sumar').forEach(btn => {
        btn.addEventListener('click', () => modificarCantidad(parseInt(btn.getAttribute('data-id')), 1));
    });

    container.querySelectorAll('.btn-restar').forEach(btn => {
        btn.addEventListener('click', () => modificarCantidad(parseInt(btn.getAttribute('data-id')), -1));
    });

    container.querySelectorAll('.btn-eliminar').forEach(btn => {
        btn.addEventListener('click', () => eliminarDelCarrito(parseInt(btn.getAttribute('data-id'))));
    });

    // Acción para finalizar la simulación de compra (Punto 9)
    const btnFinalizar = document.getElementById('btn-finalizar-compra');
    if (btnFinalizar) {
        btnFinalizar.addEventListener('click', finalizarSimulacion);
    }
}

function modificarCantidad(id, cambio) {
    const item = carrito.find(p => p.id === id);
    if (!item) return;

    item.cantidad += cambio;

    // Si la cantidad llega a cero, removemos el elemento directamente
    if (item.cantidad <= 0) {
        eliminarDelCarrito(id);
    } else {
        guardarCarritoYActualizar();
        renderizarCarrito();
    }
}

function eliminarDelCarrito(id) {
    carrito = carrito.filter(p => p.id !== id);
    guardarCarritoYActualizar();
    renderizarCarrito();
    mostrarToast("Se removió la película del carrito 🗑️");
}

function finalizarSimulacion() {
    carrito = [];
    guardarCarritoYActualizar();
    
    // Mostramos un modal de éxito súper prolijo dinámico sin usar alert() molestos
    mostrarModalExito();
}

/* ==========================================================================
   VALIDACIÓN DE FORMULARIO DE CONTACTO (Punto 7)
   ========================================================================== */

function inicializarContacto() {
    const form = document.querySelector('.form-contacto');
    if (!form) return;

    form.addEventListener('submit', async (e) => {
        e.preventDefault(); // Evitamos que refresque la pantalla antes de validar

        const nombre = document.getElementById('nombre').value.trim();
        const email = document.getElementById('email').value.trim();
        const mensaje = document.getElementById('mensaje').value.trim();

        // 1. Validación de campos obligatorios
        if (!nombre || !email || !mensaje) {
            mostrarToast("⚠️ Por favor completa todos los campos requeridos.", "error");
            return;
        }

        // 2. Validación Regex de formato de correo
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            mostrarToast("⚠️ Formato de correo electrónico inválido.", "error");
            return;
        }

        // 3. Envío Asincrónico AJAX de Formspree (Bypass para redirección GRATIS!)
        const btnEnviar = form.querySelector('.btn-enviar');
        const textoOriginalBtn = btnEnviar.innerHTML;
        btnEnviar.innerHTML = "Enviando...";
        btnEnviar.disabled = true;

        const formData = new FormData(form);

        try {
            const response = await fetch(form.action, {
                method: 'POST',
                body: formData,
                headers: {
                    'Accept': 'application/json'
                }
            });

            if (response.ok) {
                // Éxito: ¡Redireccionamos por código a gracias.html saltando la traba de Formspree!
                window.location.href = 'gracias.html';
            } else {
                throw new Error("Fallo en la respuesta del servidor.");
            }
        } catch (error) {
            console.error(error);
            mostrarToast("❌ Error al enviar el mensaje. Intenta de nuevo.", "error");
            btnEnviar.innerHTML = textoOriginalBtn;
            btnEnviar.disabled = false;
        }
    });
}

/* ==========================================================================
   COMPONENTES UI AUXILIARES (MODAL & TOAST COMPLEMENTARIOS)
   ========================================================================== */

function mostrarToast(mensaje, tipo = "info") {
    // Creamos una notificación dinámica flotante súper neón para no usar alert()
    const container = document.getElementById('toast-container') || (() => {
        const d = document.createElement('div');
        d.id = 'toast-container';
        d.style.position = 'fixed';
        d.style.bottom = '20px';
        d.style.right = '20px';
        d.style.zIndex = '9999';
        document.body.appendChild(d);
        return d;
    })();

    const toast = document.createElement('div');
    toast.className = 'custom-toast p-3 mb-2 rounded shadow-lg border';
    toast.style.background = '#151515';
    toast.style.color = '#fff';
    toast.style.borderLeft = `5px solid ${tipo === 'error' ? '#ff0055' : 'var(--color-accent)'}`;
    toast.style.borderColor = tipo === 'error' ? '#ff0055' : 'var(--color-accent)';
    toast.style.fontFamily = "'Space Mono', monospace";
    toast.style.fontSize = "0.9rem";
    toast.style.animation = "slideIn 0.3s ease-out";
    toast.innerHTML = mensaje;

    container.appendChild(toast);

    setTimeout(() => {
        toast.style.animation = "slideOut 0.3s ease-in";
        setTimeout(() => toast.remove(), 300);
    }, 3500);
}

function mostrarModalExito() {
    // Inyectamos un modal interactivo simulando el checkout con ticketera retro
    const modalWrapper = document.createElement('div');
    modalWrapper.id = 'checkout-modal';
    modalWrapper.style.position = 'fixed';
    modalWrapper.style.top = '0';
    modalWrapper.style.left = '0';
    modalWrapper.style.width = '100vw';
    modalWrapper.style.height = '100vh';
    modalWrapper.style.background = 'rgba(0,0,0,0.85)';
    modalWrapper.style.display = 'flex';
    modalWrapper.style.justifyContent = 'center';
    modalWrapper.style.alignItems = 'center';
    modalWrapper.style.zIndex = '10000';
    modalWrapper.style.backdropFilter = 'blur(10px)';

    modalWrapper.innerHTML = `
        <div class="card p-5 text-center shadow-lg border-0" style="background-color: #121212; border: 1px solid var(--color-accent) !important; max-width: 450px; width: 90%;">
            <div class="display-3 mb-3 text-info" style="color: var(--color-accent) !important; filter: drop-shadow(0 0 10px var(--color-accent));">🎟️</div>
            <h3 class="mb-3 text-uppercase font-monospace" style="color: #fff; font-family: 'Orbitron', sans-serif;">¡Alquiler Exitoso!</h3>
            <p class="text-secondary mb-4">Se generaron tus boletos de transmisión. Tu acceso digital ya se encuentra activo en tu panel del Videoclub del Stream.</p>
            <button class="btn w-100 text-dark font-monospace" id="btn-cerrar-modal" style="background-color: var(--color-accent); font-weight: bold; border-radius: 6px;">
                ¡A VER LAS PELIS! 🍿
            </button>
        </div>
    `;

    document.body.appendChild(modalWrapper);

    document.getElementById('btn-cerrar-modal').addEventListener('click', () => {
        modalWrapper.remove();
        window.location.href = 'index.html'; // Volvemos a home
    });
}

function inyectarEstilosNecesarios() {
    // Inyectamos clases de animaciones CSS para que las tarjetas de JS se vean espectaculares
    const style = document.createElement('style');
    style.innerHTML = `
        @keyframes slideIn {
            from { transform: translateX(120%); opacity: 0; }
            to { transform: translateX(0); opacity: 1; }
        }
        @keyframes slideOut {
            from { transform: translateX(0); opacity: 1; }
            to { transform: translateX(120%); opacity: 0; }
        }
        .movie-card-dinamica {
            background-color: rgba(20, 20, 20, 0.6) !important;
            border: 1px solid rgba(255, 255, 255, 0.05) !important;
            border-radius: 10px !important;
            overflow: hidden;
            transition: transform 0.3s ease, border-color 0.3s ease;
        }
        .movie-card-dinamica:hover {
            transform: translateY(-5px);
            border-color: var(--color-accent) !important;
        }
        .card-img-container {
            border-bottom: 1px solid rgba(255,255,255,0.05);
        }
        .card-hover-overlay {
            position: absolute;
            top: 0; left: 0; width: 100%; height: 100%;
            background: rgba(0, 0, 0, 0.85);
            opacity: 0;
            transition: opacity 0.3s ease;
        }
        .card-img-container:hover .card-hover-overlay {
            opacity: 1;
        }
        .btn-neon-add {
            background: transparent !important;
            color: var(--color-accent) !important;
            border: 1px solid var(--color-accent) !important;
            transition: all 0.3s ease;
            font-size: 0.8rem !important;
            font-family: 'Space Mono', monospace;
        }
        .btn-neon-add:hover {
            background: var(--color-accent) !important;
            color: #000 !important;
            box-shadow: 0 0 10px var(--color-accent);
        }
        .nav-menu li a {
            transition: all 0.3s ease;
        }
    `;
    document.head.appendChild(style);
}

/* ==========================================
   LÓGICA DE PLANES (HOME) -> CARRITO
   ========================================== */

const btnCinefilo = document.getElementById('btn-cinefilo');
const btnMaratonero = document.getElementById('btn-maratonero');

// Hacemos la función asincrónica porque depende del JSON
async function contratarPlan(evento, idPlanNuevo) {
    evento.preventDefault(); 
    
    // 1. LÓGICA QA (Autoexclusividad): Borramos cualquier plan previo del carrito (1001 o 1002)
    // Para esto, filtramos el array global "carrito" que tenés arriba de todo
    carrito = carrito.filter(item => item.id !== 1001 && item.id !== 1002);
    
    // Guardamos el carrito limpio de planes viejos
    guardarCarritoYActualizar();
    
    // 2. Usamos TU función principal para agregar el nuevo plan completo (con título, precio, etc.)
    await agregarAlCarrito(idPlanNuevo);
    
    // 3. ¡Redirección automática al carrito!
    window.location.href = 'carrito.html';
}

// Escuchadores de eventos (Solo se ejecutan si estamos en el index.html)
if (btnCinefilo && btnMaratonero) {
    btnCinefilo.addEventListener('click', (e) => contratarPlan(e, 1001));
    btnMaratonero.addEventListener('click', (e) => contratarPlan(e, 1002));
}

/* ==========================================
   VALIDACIÓN DEL FORMULARIO DE CONTACTO
   ========================================== */

const formulario = document.getElementById('formulario-contacto');

if (formulario) {
    formulario.addEventListener('submit', function(evento) {
        evento.preventDefault(); // Frenamos el envío por defecto
        
        // Capturamos todos los inputs
        const inputNombre = document.getElementById('nombre');
        const inputEmail = document.getElementById('email');
        const selectAsunto = document.getElementById('asunto');
        const inputMensaje = document.getElementById('mensaje');
        const divMensaje = document.getElementById('mensaje-validacion');
        
        // Regex para validar formato de email
        const regexEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        // Limpiamos el mensaje por si había un error anterior
        divMensaje.textContent = '';

        // 1. Validar Nombre
        if (inputNombre.value.trim() === '') {
            divMensaje.style.color = '#FF007F'; 
            divMensaje.textContent = '¡Faltó el nombre! Completalo para seguir.';
            inputNombre.focus();
            return; 
        }

        // 2. Validar Email vacío
        if (inputEmail.value.trim() === '') {
            divMensaje.style.color = '#FF007F';
            divMensaje.textContent = 'Por favor, ingresá tu correo electrónico.';
            inputEmail.focus();
            return;
        }

        // 3. Validar Formato de Email (@ y .com)
        if (!regexEmail.test(inputEmail.value)) {
            divMensaje.style.color = '#FF007F';
            divMensaje.textContent = 'Mmm... ese correo no parece válido. Revisá que tenga el @ y el dominio.';
            inputEmail.focus();
            return;
        }

        // 4. Validar Select de Asunto
        if (selectAsunto.value === '') {
            divMensaje.style.color = '#FF007F';
            divMensaje.textContent = 'Elegí un asunto de la lista desplegable, por favor.';
            selectAsunto.focus();
            return;
        }

        // 5. Validar Textarea del Mensaje
        if (inputMensaje.value.trim() === '') {
            divMensaje.style.color = '#FF007F';
            divMensaje.textContent = '¡No te olvides de escribir tu mensaje!';
            inputMensaje.focus();
            return;
        }

        // Si llegamos hasta acá, está todo 10 puntos
        divMensaje.style.color = '#00D1FF'; 
        divMensaje.textContent = '¡Todo perfecto! Enviando mensaje...';
        
        // Mandamos el formulario a Formspree después de 1.5 segundos
        setTimeout(() => {
            formulario.submit();
        }, 1500); 
    });
}