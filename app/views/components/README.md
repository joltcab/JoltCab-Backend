# Tailwind CSS v4 Components

Componentes reutilizables con soporte dark/light theme para JoltCab.

## 📦 Componentes Disponibles

### 1. Stat Card (Tarjeta de Estadísticas)

Muestra métricas y estadísticas con iconos y tendencias.

**Uso:**
```ejs
<%- include('components/stat-card', {
    title: 'Total Users',
    value: '1,234',
    icon: 'fa-users',
    trend: '+12.5',
    trendUp: true,
    color: 'blue',
    subtitle: 'This month'
}) %>
```

**Opciones:**
- `title` - Título de la estadística (default: 'Stat Title')
- `value` - Valor a mostrar (default: '0')
- `icon` - Clase de Font Awesome (default: 'fa-chart-bar')
- `trend` - Porcentaje de cambio (optional)
- `trendUp` - true para tendencia positiva, false para negativa (default: true)
- `color` - blue|green|purple|orange|red|indigo (default: 'blue')
- `subtitle` - Texto adicional (optional)

---

### 2. Button (Botón)

Botones con diferentes estilos y tamaños.

**Uso:**
```ejs
<%- include('components/button', {
    text: 'Save Changes',
    type: 'primary',
    size: 'md',
    icon: 'fa-save',
    onclick: 'saveData()'
}) %>
```

**Opciones:**
- `text` - Texto del botón (default: 'Button')
- `type` - primary|secondary|danger|success|ghost|outline (default: 'primary')
- `buttonType` - button|submit|reset - HTML button type (default: 'button')
- `size` - sm|md|lg (default: 'md')
- `icon` - Clase de Font Awesome (optional)
- `iconPosition` - left|right (default: 'left')
- `href` - URL para enlaces (optional)
- `onclick` - Función JavaScript (optional)
- `disabled` - true para deshabilitar (default: false)
- `fullWidth` - true para ancho completo (default: false)
- `className` - Clases adicionales (optional)

**Nota**: Por defecto, los botones son `type="button"` para evitar envíos accidentales de formularios. Usa `buttonType: 'submit'` para botones de envío de formularios.

---

### 3. Input (Campo de Entrada)

Inputs con labels, iconos y validación.

**Uso:**
```ejs
<%- include('components/input', {
    label: 'Email Address',
    name: 'email',
    type: 'email',
    placeholder: 'Enter your email',
    required: true,
    icon: 'fa-envelope',
    help: 'We will never share your email'
}) %>
```

**Opciones:**
- `label` - Etiqueta del campo (optional)
- `name` - Nombre del input (required)
- `type` - text|email|password|number|etc (default: 'text')
- `placeholder` - Texto placeholder (optional)
- `value` - Valor inicial (optional)
- `required` - true para requerido (default: false)
- `disabled` - true para deshabilitar (default: false)
- `error` - Mensaje de error (optional)
- `help` - Texto de ayuda (optional)
- `icon` - Clase de Font Awesome (optional)
- `className` - Clases adicionales (optional)

---

### 4. Alert (Alerta)

Alertas y notificaciones con diferentes tipos.

**Uso:**
```ejs
<%- include('components/alert', {
    type: 'success',
    title: 'Success!',
    message: 'Your changes have been saved successfully.',
    dismissible: true
}) %>
```

**Opciones:**
- `type` - info|success|warning|error (default: 'info')
- `title` - Título de la alerta (optional)
- `message` - Mensaje de la alerta (required)
- `dismissible` - true para poder cerrar (default: true)
- `icon` - Clase de Font Awesome personalizada (optional)

---

### 5. Modal (Diálogo)

Modales responsivos con diferentes tamaños.

**Uso:**
```ejs
<%- include('components/modal', {
    id: 'confirmModal',
    title: 'Confirm Action',
    size: 'md',
    content: '<p>Are you sure you want to delete this item?</p>'
}) %>

<!-- Para abrir el modal: -->
<button onclick="showModal('confirmModal')">Open Modal</button>
```

**Opciones:**
- `id` - ID único del modal (default: 'modal')
- `title` - Título del modal (default: 'Modal Title')
- `size` - sm|md|lg|xl|full (default: 'md')
- `content` - Contenido HTML del modal (required)

**Funciones JavaScript:**
- `showModal(id)` - Mostrar modal
- `hideModal(id)` - Ocultar modal

---

## 🎨 Theme Support

Todos los componentes soportan dark/light theme automáticamente usando las variables de Tailwind:
- `bg-background` / `text-foreground`
- `bg-card` / `border-border`
- `bg-primary` / `text-primary-foreground`
- `bg-muted` / `text-muted-foreground`

El tema se puede cambiar con el toggle de tema en cualquier página.

---

## 💡 Ejemplo Completo

Ver `app/views/components-demo.html` para ejemplos de todos los componentes.

---

## 🚀 Cómo Usar

1. Incluir el componente en cualquier vista EJS:
```ejs
<%- include('components/button', { text: 'Click Me', type: 'primary' }) %>
```

2. Los componentes ya tienen Tailwind CSS v4 incluido
3. Todos los estilos se adaptan automáticamente al tema (dark/light)
4. Usar Font Awesome para iconos (ya incluido en el proyecto)
