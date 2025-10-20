# Widget de Chat con IA - Guía de Integración

## 🎯 Descripción

Widget de chat flotante con IA para soporte en tiempo real. Incluye:
- ✅ Soporte multilingüe (español/inglés)
- ✅ Respuestas instantáneas con GPT
- ✅ Diseño responsive y moderno
- ✅ Acciones rápidas predefinidas
- ✅ Historial de conversación
- ✅ Fácil de integrar

## 📦 Archivos Creados

```
public/
├── js/
│   └── ai-chat-widget.js         # Widget principal
└── chat-widget-demo.html          # Página de demostración
```

## 🚀 Integración Rápida

### Opción 1: Auto-inicialización (Recomendado)

Agrega esto a cualquier página HTML:

```html
<!-- Cargar el widget -->
<script src="/js/ai-chat-widget.js"></script>

<!-- Activar con data attributes -->
<div data-joltcab-chat 
     data-language="es" 
     data-user-role="User"
     data-position="bottom-right"
     data-primary-color="#10b981">
</div>
```

### Opción 2: Inicialización Manual

```html
<!-- Cargar el widget -->
<script src="/js/ai-chat-widget.js"></script>

<script>
  // Inicializar manualmente
  window.joltcabChat = new JoltCabChatWidget({
    apiEndpoint: '/api/ai/support-chat',
    language: 'es',          // 'es' o 'en'
    userRole: 'User',        // User, Driver, Admin, Partner, etc.
    position: 'bottom-right', // 'bottom-right' o 'bottom-left'
    primaryColor: '#10b981'  // Color del tema
  });
</script>
```

## ⚙️ Configuración

### Parámetros Disponibles

| Parámetro | Tipo | Default | Descripción |
|-----------|------|---------|-------------|
| `apiEndpoint` | string | `/api/ai/support-chat` | Endpoint de la API de soporte |
| `language` | string | `'es'` | Idioma del widget: `'es'` o `'en'` |
| `userRole` | string | `'User'` | Rol del usuario (User, Driver, Admin, etc.) |
| `position` | string | `'bottom-right'` | Posición: `'bottom-right'` o `'bottom-left'` |
| `primaryColor` | string | `'#10b981'` | Color principal del widget |

### Ejemplos de Configuración

**Para conductores en inglés:**
```html
<div data-joltcab-chat 
     data-language="en" 
     data-user-role="Driver"
     data-position="bottom-left">
</div>
```

**Para administradores:**
```html
<div data-joltcab-chat 
     data-language="es" 
     data-user-role="Admin"
     data-primary-color="#6366f1">
</div>
```

## 🎨 Personalización

### Cambiar Colores

Puedes cambiar el color principal del widget:

```javascript
new JoltCabChatWidget({
  primaryColor: '#ff6b6b'  // Rojo personalizado
});
```

### Modificar Acciones Rápidas

Edita el método `getQuickActions()` en `ai-chat-widget.js`:

```javascript
getQuickActions() {
  const actions = this.options.language === 'es' ? [
    '¿Cómo cancelo un viaje?',
    '¿Métodos de pago?',
    'Contactar soporte',
    '¿Cómo funciona WhatsApp?'  // Nueva acción
  ] : [
    'How do I cancel a trip?',
    'Payment methods',
    'Contact support',
    'How does WhatsApp work?'    // Nueva acción
  ];
  
  return actions.map(action => 
    `<button class="joltcab-quick-action" data-action="${action}">${action}</button>`
  ).join('');
}
```

## 📱 Integración en Diferentes Páginas

### Landing Page Principal

Agregar al final del `<body>` en tu landing page:

```html
<script src="/js/ai-chat-widget.js"></script>
<div data-joltcab-chat data-language="es" data-user-role="User"></div>
```

### Panel de Usuario

```html
<script src="/js/ai-chat-widget.js"></script>
<div data-joltcab-chat 
     data-language="es" 
     data-user-role="User"
     data-primary-color="#10b981">
</div>
```

### Panel de Conductor

```html
<script src="/js/ai-chat-widget.js"></script>
<div data-joltcab-chat 
     data-language="es" 
     data-user-role="Driver"
     data-primary-color="#f59e0b">
</div>
```

### Panel de Admin

```html
<script src="/js/ai-chat-widget.js"></script>
<div data-joltcab-chat 
     data-language="es" 
     data-user-role="Admin"
     data-primary-color="#6366f1">
</div>
```

## 🧪 Pruebas

### Ver Demo

Visita: `http://localhost:5000/chat-widget-demo.html`

### Probar Funcionalidad

1. **Abrir el chat:** Click en el botón verde flotante
2. **Enviar mensaje:** Escribe y presiona Enter o click en enviar
3. **Acciones rápidas:** Click en los botones predefinidos
4. **Cerrar:** Click en la X del botón flotante

### Mensajes de Prueba

```
¿Cómo cancelo un viaje?
¿Cómo funciona el pago?
¿Puedo cambiar mi destino?
Necesito ayuda con mi cuenta
```

## 🔧 API del Widget

### Métodos Públicos

```javascript
const chat = new JoltCabChatWidget(options);

// Abrir/cerrar programáticamente
chat.toggleChat();

// Enviar mensaje programáticamente
chat.addMessage('Hola, ¿en qué puedo ayudarte?', 'bot');

// Mostrar indicador de escritura
chat.showTyping(true);
```

### Eventos Personalizados

Puedes escuchar eventos del widget (requiere modificación):

```javascript
// En ai-chat-widget.js, agregar:
this.onMessageSent = options.onMessageSent || (() => {});
this.onMessageReceived = options.onMessageReceived || (() => {});

// Luego al inicializar:
new JoltCabChatWidget({
  onMessageSent: (message) => {
    console.log('Usuario envió:', message);
  },
  onMessageReceived: (response) => {
    console.log('Bot respondió:', response);
  }
});
```

## 🌐 Internacionalización

### Agregar Nuevo Idioma

Para agregar portugués, edita `ai-chat-widget.js`:

```javascript
getQuickActions() {
  let actions;
  
  if (this.options.language === 'es') {
    actions = ['¿Cómo cancelo un viaje?', '¿Cómo pago?'];
  } else if (this.options.language === 'en') {
    actions = ['How do I cancel?', 'Payment methods'];
  } else if (this.options.language === 'pt') {
    actions = ['Como cancelar?', 'Métodos de pagamento'];
  }
  
  return actions.map(action => 
    `<button class="joltcab-quick-action" data-action="${action}">${action}</button>`
  ).join('');
}
```

## 📊 Analytics

### Trackear Uso del Chat

```javascript
new JoltCabChatWidget({
  onMessageSent: (message) => {
    // Google Analytics
    if (typeof gtag !== 'undefined') {
      gtag('event', 'chat_message_sent', {
        'event_category': 'Chat',
        'event_label': message.substring(0, 50)
      });
    }
  }
});
```

## ⚡ Optimización

### Lazy Loading

Carga el widget solo cuando el usuario lo necesite:

```html
<button id="open-support" onclick="loadChatWidget()">
  Soporte
</button>

<script>
  function loadChatWidget() {
    if (!window.joltcabChat) {
      const script = document.createElement('script');
      script.src = '/js/ai-chat-widget.js';
      script.onload = () => {
        window.joltcabChat = new JoltCabChatWidget({
          language: 'es',
          userRole: 'User'
        });
        window.joltcabChat.toggleChat();
      };
      document.head.appendChild(script);
    } else {
      window.joltcabChat.toggleChat();
    }
  }
</script>
```

## 🐛 Troubleshooting

### El widget no aparece

1. Verificar que el archivo JS está cargado:
   ```javascript
   console.log(window.JoltCabChatWidget); // Debe retornar función
   ```

2. Verificar errores en consola del navegador (F12)

3. Asegurarse que el data attribute está presente:
   ```html
   <div data-joltcab-chat></div>
   ```

### El chat no responde

1. Verificar que el servidor está corriendo en puerto 5000
2. Verificar endpoint en configuración:
   ```javascript
   apiEndpoint: '/api/ai/support-chat'
   ```
3. Ver logs del servidor para errores

### Problemas de estilo

1. Verificar que no hay conflictos CSS
2. El widget usa `z-index: 9999`, asegurarse que nada lo tape
3. Revisar que los estilos se inyectaron correctamente

## 📱 Responsive

El widget es completamente responsive:
- Desktop: 380px de ancho
- Mobile: Se adapta al ancho de la pantalla (calc(100vw - 40px))
- Height: Se adapta a la altura disponible

## 🔒 Seguridad

El widget:
- ✅ No almacena datos sensibles en localStorage
- ✅ Todas las comunicaciones son via HTTPS en producción
- ✅ No expone credenciales de API
- ✅ Sanitiza mensajes (formato básico)

Para mayor seguridad, considera:
- Implementar rate limiting en el backend
- Agregar CAPTCHA si detectas abuso
- Validar roles de usuario en el servidor

## 🚀 Próximas Mejoras

- [ ] Soporte para adjuntar archivos/imágenes
- [ ] Notificaciones de sonido
- [ ] Modo offline con cola de mensajes
- [ ] Reacciones a mensajes (👍 👎)
- [ ] Transferir a agente humano
- [ ] Streaming de respuestas (tiempo real)
- [ ] Temas oscuro/claro
- [ ] Minimizar sin cerrar (badge de notificaciones)

## 📄 Licencia

Este widget es parte del proyecto JoltCab.

## 🆘 Soporte

Para preguntas o problemas:
- Revisar `docs/AI-INTEGRATION.md` para detalles de la API
- Ver logs del servidor: `/tmp/logs/Server_*.log`
- Contactar al equipo de desarrollo
