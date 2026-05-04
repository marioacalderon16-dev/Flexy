# 🚀 Flexy MiniFramework Frontend — Documentación Oficial

> Un framework frontend reactivo, ligero y moderno construido desde cero con Signals.

---

## 📑 Tabla de Contenidos

1. [Visión General](#1-visión-general)
2. [Arquitectura](#2-arquitectura)
3. [Guía de Inicio Rápido](#3-guía-de-inicio-rápido)
4. [Sistema de Reactividad (Signals)](#4-sistema-de-reactividad-signals)
5. [Sistema de Componentes](#5-sistema-de-componentes)
6. [Helper DOM Reactivo](#6-helper-dom-reactivo)
7. [Router](#7-router)
8. [Cliente HTTP](#8-cliente-http)
9. [Configuración](#9-configuración)
10. [API de Referencia](#10-api-de-referencia)
11. [Convenciones y Buenas Prácticas](#11-convenciones-y-buenas-prácticas)
12. [Ejemplos Completos](#12-ejemplos-completos)

---

## 1. Visión General

**MiniFramework** es un framework frontend minimalista inspirado en las mejores ideas de React, Vue y SolidJS, pero construido desde cero con un sistema de reactividad basado en **Signals**.

### ✨ Características Principales

| Característica | Descripción |
|----------------|-------------|
| 🔄 **Reactividad fina** | Actualizaciones granulares gracias a Signals |
| 🧩 **Componentes funcionales** | Define componentes como funciones puras |
| 🌐 **Router integrado** | Navegación SPA con parámetros y wildcards |
| 🎯 **DOM helper reactivo** | Creación de elementos con bindings automáticos |
| 📡 **Cliente HTTP** | Cliente REST con autenticación configurable |
| ⚡ **Sin virtual DOM** | Manipulación directa del DOM real |
| 📦 **Ligero** | Sin dependencias externas |

---

## 2. Arquitectura

```
src/
├── main.js                 # Punto de entrada
├── config/
│   └── app.js              # Configuración de la app
├── core/
│   ├── signal.js           # Sistema de reactividad
│   ├── dom.js              # Helper DOM reactivo
│   ├── httpClient.js       # Cliente HTTP
│   └── index.js            # Barrel exports
├── components/
│   ├── Component.js        # Sistema de componentes
│   ├── Router.js           # Componente router
│   ├── App.js              # Componente raíz
│   └── index.js            # Registro automático
├── features/
│   └── router/
│       ├── router.state.js   # Estado de navegación
│       ├── router.utils.js   # Matching de rutas
│       └── routes.config.js  # Configuración de rutas
└── shared/
    └── utils/
        └── logger.js         # Logger de la app
```

### Flujo de Datos

```
┌─────────────┐     ┌─────────────┐     ┌─────────────┐
│   Signal    │────▶│  Computed   │────▶│   Effect    │
│   (Estado)  │     │  (Derivado) │     │  (DOM/UI)   │
└─────────────┘     └─────────────┘     └─────────────┘
       │                                    │
       │         ┌─────────────┐            │
       └────────▶│   Batch     │◀───────────┘
                 │ (Updates)   │
                 └─────────────┘
```

---

## 3. Guía de Inicio Rápido

### 3.1 Estructura Mínima de un Proyecto

```html
<!-- index.html -->
<!DOCTYPE html>
<html>
<head>
  <title>Mi App</title>
</head>
<body>
  <div id="app"></div>
  <script type="module" src="/src/main.js"></script>
</body>
</html>
```

### 3.2 Punto de Entrada (`main.js`)

```javascript
import './style.css'
import config from './config/app.js'
import { logger } from './shared/utils/logger.js'
import '@components/index.js'        // Registra todos los componentes
import { renderApp } from '@components/Component.js'

document.title = config.name

const appContainer = document.getElementById('app')
if (appContainer) {
  renderApp('App', appContainer)
} else {
  logger.error('❌ No se encontró el contenedor #app')
}
```

### 3.3 Componente Raíz (`App.js`)

```javascript
import { define, c } from '@components/Component.js'
import { h } from '@features/dom/dom.js'

define('App', () => {
  return h('div', { className: 'app-wrapper' },
    c('Router')
  )
})
```

### 3.4 Tu Primer Componente

```javascript
import { define, c } from '@components/Component.js'
import { h } from '@features/dom/dom.js'
import { signal } from '@core/signal.js'

define('Counter', () => {
  const count = signal(0)

  return h('div', { className: 'counter' },
    h('h2', {}, 'Contador: ', count),
    h('button', {
      onClick: () => count.set(count.get() + 1)
    }, 'Incrementar')
  )
})
```

---

## 4. Sistema de Reactividad (Signals)

El corazón del framework. Inspirado en SolidJS y Preact Signals.

### 4.1 Signal

Un contenedor reactivo de valor.

```javascript
import { signal } from '@core/signal.js'

// Crear
const name = signal('Ana')
const age = signal(25)

// Leer (se suscribe automáticamente en efectos)
console.log(name.get())  // 'Ana'

// Escribir (dispara actualizaciones)
age.set(26)
```

### 4.2 Computed

Valor derivado que se recalcula automáticamente cuando sus dependencias cambian.

```javascript
import { signal, computed } from '@core/signal.js'

const firstName = signal('Juan')
const lastName = signal('Pérez')

const fullName = computed(() => {
  return `${firstName.get()} ${lastName.get()}`
})

console.log(fullName.get())  // 'Juan Pérez'
firstName.set('Carlos')     // fullName se recalcula automáticamente
```

### 4.3 Effect

Ejecuta código automáticamente cuando las Signals que lee cambian.

```javascript
import { signal, effect } from '@core/signal.js'

const theme = signal('light')

// Se ejecuta inmediatamente y cada vez que theme cambie
effect(() => {
  document.body.className = theme.get()
  console.log(`Tema cambiado a: ${theme.get()}`)
})

theme.set('dark')  // El efecto se ejecuta de nuevo
```

### 4.4 Batch

Agrupa múltiples actualizaciones para ejecutarlas en un solo ciclo.

```javascript
import { signal, batch } from '@core/signal.js'

const a = signal(1)
const b = signal(2)

// Sin batch: los efectos se ejecutan 2 veces
// Con batch: los efectos se ejecutan 1 vez al final
batch(() => {
  a.set(10)
  b.set(20)
})
```

### 4.5 Diagrama de Reactividad

```
┌──────────┐         ┌──────────┐         ┌──────────┐
│  Signal  │◀───────▶│ Computed │◀───────▶│  Effect  │
│ count=0  │  deps   │ doubled  │  deps   │  console │
└────┬─────┘         └────┬─────┘         └────┬─────┘
     │                    │                    │
     │  count.set(5)      │  doubled.get()     │  auto-run
     │  ► notifica subs    │  ► recalcula       │  ► ejecuta
     │                    │                    │
     └────────────────────┴────────────────────┘
```

---

## 5. Sistema de Componentes

### 5.1 Definir un Componente

```javascript
import { define, c } from '@components/Component.js'
import { h } from '@features/dom/dom.js'

define('NombreDelComponente', (props = {}) => {
  // Lógica del componente
  // Retorna un elemento DOM
  return h('div', {}, 'Contenido')
})
```

### 5.2 Composición de Componentes

```javascript
import { define, c } from '@components/Component.js'
import { h } from '@features/dom/dom.js'

define('Header', () => {
  return h('header', {}, 'Mi App')
})

define('Layout', () => {
  return h('div', { className: 'layout' },
    c('Header'),           // ← Composición
    h('main', {}, 'Contenido')
  )
})
```

### 5.3 Componentes Reactivos

Para componentes que necesitan re-renderizar cuando cambian las props:

```javascript
define('UserCard', (props) => {
  // El componente se re-renderiza automáticamente
  // cuando las props cambian
  return h('div', { className: 'card' },
    h('h3', {}, props.name),
    h('p', {}, props.email)
  )
}, true)  // ← isReactive = true
```

### 5.4 Renderizado Manual

```javascript
import { render } from '@components/Component.js'

const renderer = render(
  (props) => h('div', {}, `Hola ${props.name}`),
  document.getElementById('container'),
  { name: 'Mundo' }
)

// Actualizar props
renderer.update({ name: 'Framework' })

// Limpiar
renderer.cleanup()
```

---

## 6. Helper DOM Reactivo

El helper `h` permite crear elementos DOM con bindings reactivos automáticos.

### 6.1 Sintaxis Básica

```javascript
import { h } from '@features/dom/dom.js'

// Elemento simple
h('div', { className: 'container' }, 'Texto')

// Con múltiples hijos
h('ul', {},
  h('li', {}, 'Item 1'),
  h('li', {}, 'Item 2')
)
```

### 6.2 Atributos y Props

```javascript
h('input', {
  type: 'text',
  placeholder: 'Escribe aquí...',
  value: 'valor inicial',
  disabled: false,
  readOnly: true
})
```

### 6.3 Eventos

```javascript
// Evento simple
h('button', {
  onClick: (e) => console.log('Click!')
}, 'Click me')

// Evento con signal (handler dinámico)
const handler = signal(() => console.log('A'))
h('button', {
  onClick: handler  // Se actualiza automáticamente
}, 'Click')
```

### 6.4 Clases Reactivas

```javascript
import { signal } from '@core/signal.js'

const isActive = signal(false)

// 1. Signal directo
h('div', { className: isActive })

// 2. Array con signal
h('div', { className: ['base', isActive] })

// 3. Objeto condicional
h('div', { className: {
  'base': true,
  'active': isActive,      // Se evalúa reactivamente
  'hidden': () => !isActive.get()
}})
```

### 6.5 Estilos Reactivos

```javascript
const color = signal('red')
const size = signal(16)

h('div', {
  style: {
    color: color,           // Signal
    fontSize: size,         // Signal
    padding: '10px'         // Valor estático
  }
}, 'Texto con estilo dinámico')
```

### 6.6 Texto Reactivo

```javascript
import { signal } from '@core/signal.js'

const message = signal('Hola')

h('p', {}, message)  // El texto se actualiza automáticamente

// O usando helper text()
import { text } from '@features/dom/dom.js'
h('p', {}, text(message))
```

### 6.7 Atributos Reactivos

```javascript
const src = signal('/img/photo.jpg')
const alt = signal('Foto de perfil')

h('img', {
  'attr:src': src,          // Atributo reactivo
  'attr:alt': alt
})
```

### 6.8 Fragmentos

```javascript
import { fragment } from '@features/dom/dom.js'

fragment(
  h('h1', {}, 'Título'),
  h('p', {}, 'Párrafo'),
  null,  // Se ignora automáticamente
  'Texto plano'
)
```

### 6.9 Bindings Múltiples

```javascript
import { bind } from '@features/dom/dom.js'

const className = signal('active')
const style = signal({ color: 'blue' })
const disabled = signal(false)

const el = h('button', {})
bind(el, {
  className: className,
  style: style,
  disabled: disabled
})
```

---

## 7. Router

Sistema de enrutamiento SPA con soporte para parámetros y wildcards.

### 7.1 Configuración de Rutas

```javascript
// src/features/router/routes.config.js
export const routes = [
  { path: '/', component: 'HomePage', name: 'home' },
  { path: '/about', component: 'AboutPage', name: 'about' },
  { path: '/products/:id', component: 'ProductPage', name: 'product' },
  { path: '/users/:userId/posts/:postId', component: 'PostPage', name: 'post' },
  { path: '*', component: 'NotFoundPage', name: 'notfound' }
]
```

### 7.2 Navegación Programática

```javascript
import { navigate, replace, goBack, goForward } from '@features/router/router.state.js'

// Navegar a una ruta
navigate('/about')

// Reemplazar ruta actual (sin historial)
replace('/login')

// Navegación del historial
goBack()
goForward()
```

### 7.3 Navegación Declarativa

```javascript
import { h } from '@features/dom/dom.js'
import { navigate } from '@features/router/router.state.js'

h('a', {
  href: '/about',
  onClick: (e) => {
    e.preventDefault()
    navigate('/about')
  }
}, 'Ir a About')
```

### 7.4 Acceso a Parámetros de Ruta

```javascript
define('ProductPage', (props) => {
  // props.params.id  ← Parámetro de la ruta /products/:id
  return h('div', {},
    h('h1', {}, `Producto #${props.params.id}`)
  )
})
```

### 7.5 Generar URLs

```javascript
import { generateUrl } from '@features/router/routes.config.js'

const url = generateUrl('product', { id: 42 })
// → '/products/42'
```

### 7.6 Router como Componente

```javascript
define('App', () => {
  return h('div', { className: 'app-wrapper' },
    c('Router')  // Renderiza el componente según la ruta actual
  )
})
```

---

## 8. Cliente HTTP

Cliente REST flexible con interceptores de autenticación.

### 8.1 Configuración Básica

```javascript
import { HttpClient } from '@core/httpClient.js'

const api = new HttpClient({
  baseUrl: 'https://api.ejemplo.com',
  headers: {
    'Accept': 'application/json'
  }
})
```

### 8.2 Con Autenticación

```javascript
const api = new HttpClient({
  baseUrl: 'https://api.ejemplo.com',
  auth: {
    type: 'Bearer',
    tokenGetter: () => localStorage.getItem('token')
  }
})
```

### 8.3 Realizar Peticiones

```javascript
// GET
const users = await api.get('users')

// GET con headers adicionales
const user = await api.get('users/123', {
  'X-Custom-Header': 'valor'
})

// POST
const newUser = await api.post('users', {
  name: 'Juan',
  email: 'juan@ejemplo.com'
})

// PUT
await api.put('users/123', { name: 'Juan Actualizado' })

// PATCH
await api.patch('users/123', { email: 'nuevo@ejemplo.com' })

// DELETE
await api.delete('users/123')
```

### 8.4 Manejo de Errores

```javascript
try {
  const data = await api.get('users/999')
} catch (error) {
  console.error('Error:', error.message)
  // El error incluye el mensaje del servidor si existe
}
```

---

## 9. Configuración

### 9.1 Variables de Entorno

```javascript
// src/config/app.js
const config = {
  name: import.meta.env.VITE_APP_NAME || 'Mi App',
  version: import.meta.env.VITE_APP_VERSION || '1.0.0',
  mode: import.meta.env.MODE || 'development'
}

export default config
```

### 9.2 Uso en Componentes

```javascript
import config from './config/app.js'

document.title = config.name
console.log(`Versión: ${config.version}`)
```

---

## 10. API de Referencia

### 10.1 Core (Signals)

| Función | Descripción | Ejemplo |
|---------|-------------|---------|
| `signal(value)` | Crea un Signal | `const s = signal(0)` |
| `computed(fn)` | Crea un valor derivado | `const c = computed(() => s.get() * 2)` |
| `effect(fn)` | Crea un efecto | `effect(() => console.log(s.get()))` |
| `Batch.run(fn)` | Ejecuta en batch | `Batch.run(() => { a.set(1); b.set(2) })` |

### 10.2 Componentes

| Función | Descripción | Ejemplo |
|---------|-------------|---------|
| `define(name, fn, isReactive?)` | Define un componente | `define('Btn', () => h('button'))` |
| `c(name, props?)` | Instancia un componente | `c('Btn', { text: 'OK' })` |
| `renderApp(name, container)` | Renderiza app raíz | `renderApp('App', document.getElementById('app'))` |
| `render(fn, container, props)` | Renderizado manual | `render(MyComp, el, {})` |

### 10.3 DOM Helper

| Función | Descripción | Ejemplo |
|---------|-------------|---------|
| `h(tag, attrs, ...children)` | Crea elemento | `h('div', { className: 'x' }, 'Hola')` |
| `text(content)` | Crea nodo de texto | `text(signal('Hola'))` |
| `fragment(...children)` | Crea fragmento | `fragment(h('p'), h('p'))` |
| `bind(el, bindings)` | Bindings múltiples | `bind(el, { className: s })` |
| `bindProp(el, prop, signal)` | Propiedad reactiva | `bindProp(input, 'value', val)` |
| `bindAttr(el, attr, signal)` | Atributo reactivo | `bindAttr(img, 'src', src)` |
| `reactiveText(signal)` | Texto reactivo | `reactiveText(count)` |
| `clearElement(el)` | Limpia elemento | `clearElement(container)` |

### 10.4 Router

| Función | Descripción | Ejemplo |
|---------|-------------|---------|
| `navigate(path)` | Navega a ruta | `navigate('/about')` |
| `replace(path)` | Reemplaza ruta | `replace('/login')` |
| `goBack()` | Atrás | `goBack()` |
| `goForward()` | Adelante | `goForward()` |
| `matchRoute(path)` | Match de ruta | `matchRoute('/products/1')` |
| `generateUrl(name, params)` | Genera URL | `generateUrl('product', {id:1})` |

### 10.5 HTTP Client

| Método | Descripción | Ejemplo |
|--------|-------------|---------|
| `get(endpoint, headers?)` | GET | `api.get('users')` |
| `post(endpoint, data, headers?)` | POST | `api.post('users', {name})` |
| `put(endpoint, data, headers?)` | PUT | `api.put('users/1', data)` |
| `patch(endpoint, data, headers?)` | PATCH | `api.patch('users/1', data)` |
| `delete(endpoint, headers?)` | DELETE | `api.delete('users/1')` |

---

## 11. Convenciones y Buenas Prácticas

### 11.1 Estructura de Carpetas

```
src/
├── components/          # Componentes reutilizables
│   ├── ui/             # Componentes de UI (Button, Input, Card)
│   ├── layout/         # Layouts (Header, Sidebar, Footer)
│   └── pages/          # Páginas (HomePage, AboutPage)
├── features/           # Funcionalidades específicas
│   ├── router/         # Configuración de rutas
│   └── auth/           # Lógica de autenticación
├── core/               # Código del framework
├── shared/             # Utilidades compartidas
│   └── utils/
├── config/             # Configuración
└── style.css           # Estilos globales
```

### 11.2 Nomenclatura

- **Componentes**: PascalCase (`UserCard`, `NavBar`)
- **Signals**: descriptivo (`count`, `isLoading`, `userData`)
- **Funciones**: camelCase (`handleClick`, `fetchData`)
- **Archivos**: camelCase para utilidades, PascalCase para componentes

### 11.3 Patrones Recomendados

```javascript
// ✅ Separar estado y UI
define('TodoList', () => {
  // 1. Estado
  const todos = signal([])
  const newTodo = signal('')

  // 2. Funciones
  const addTodo = () => {
    if (!newTodo.get().trim()) return
    todos.set([...todos.get(), { text: newTodo.get(), done: false }])
    newTodo.set('')
  }

  const toggleTodo = (index) => {
    const list = todos.get()
    list[index].done = !list[index].done
    todos.set([...list])
  }

  // 3. UI
  return h('div', { className: 'todo-list' },
    h('input', {
      value: newTodo,
      onInput: (e) => newTodo.set(e.target.value),
      placeholder: 'Nueva tarea...'
    }),
    h('button', { onClick: addTodo }, 'Añadir'),
    h('ul', {},
      // Lista reactiva
      () => todos.get().map((todo, i) =>
        h('li', {
          className: { done: todo.done },
          onClick: () => toggleTodo(i)
        }, todo.text)
      )
    )
  )
})
```

### 11.4 Anti-patrones a Evitar

```javascript
// ❌ No mutar signals directamente en el render
// ❌ No crear signals dentro de efectos
// ❌ No leer signals sin .get() en efectos
// ❌ No olvidar cleanup en componentes dinámicos
```

---

## 12. Ejemplos Completos

### 12.1 Aplicación de Notas

```javascript
// features/notes/notes.store.js
import { signal, computed } from '@core/signal.js'

export const notes = signal([
  { id: 1, title: 'Comprar leche', content: 'Ir al supermercado' }
])

export const notesCount = computed(() => notes.get().length)

export const addNote = (title, content) => {
  const newNote = { id: Date.now(), title, content }
  notes.set([...notes.get(), newNote])
}

export const deleteNote = (id) => {
  notes.set(notes.get().filter(n => n.id !== id))
}

// components/pages/NotesPage.js
import { define, c } from '@components/Component.js'
import { h } from '@features/dom/dom.js'
import { notes, notesCount, addNote, deleteNote } from '@features/notes/notes.store.js'

define('NotesPage', () => {
  const title = signal('')
  const content = signal('')

  const handleSubmit = (e) => {
    e.preventDefault()
    addNote(title.get(), content.get())
    title.set('')
    content.set('')
  }

  return h('div', { className: 'notes-page' },
    h('h1', {}, 'Mis Notas'),
    h('p', {}, `Total: `, notesCount),

    h('form', { onSubmit: handleSubmit },
      h('input', {
        value: title,
        placeholder: 'Título',
        onInput: (e) => title.set(e.target.value)
      }),
      h('textarea', {
        value: content,
        placeholder: 'Contenido',
        onInput: (e) => content.set(e.target.value)
      }),
      h('button', { type: 'submit' }, 'Guardar')
    ),

    h('div', { className: 'notes-grid' },
      () => notes.get().map(note =>
        h('div', { className: 'note-card', key: note.id },
          h('h3', {}, note.title),
          h('p', {}, note.content),
          h('button', {
            onClick: () => deleteNote(note.id)
          }, 'Eliminar')
        )
      )
    )
  )
})
```

### 12.2 Formulario de Login con Validación

```javascript
define('LoginPage', () => {
  const email = signal('')
  const password = signal('')
  const errors = signal({})
  const isSubmitting = signal(false)

  const validate = () => {
    const e = {}
    if (!email.get().includes('@')) e.email = 'Email inválido'
    if (password.get().length < 6) e.password = 'Mínimo 6 caracteres'
    errors.set(e)
    return Object.keys(e).length === 0
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!validate()) return

    isSubmitting.set(true)
    try {
      await api.post('auth/login', {
        email: email.get(),
        password: password.get()
      })
      navigate('/dashboard')
    } catch (err) {
      errors.set({ general: err.message })
    } finally {
      isSubmitting.set(false)
    }
  }

  return h('div', { className: 'login-page' },
    h('form', { onSubmit: handleSubmit },
      h('input', {
        type: 'email',
        value: email,
        placeholder: 'Email',
        onInput: (e) => email.set(e.target.value)
      }),
      () => errors.get().email && h('span', { className: 'error' }, errors.get().email),

      h('input', {
        type: 'password',
        value: password,
        placeholder: 'Contraseña',
        onInput: (e) => password.set(e.target.value)
      }),
      () => errors.get().password && h('span', { className: 'error' }, errors.get().password),

      h('button', {
        type: 'submit',
        disabled: isSubmitting
      }, () => isSubmitting.get() ? 'Cargando...' : 'Iniciar Sesión'),

      () => errors.get().general && h('div', { className: 'error-general' }, errors.get().general)
    )
  )
})
```

### 12.3 Dashboard con Datos de API

```javascript
define('DashboardPage', () => {
  const users = signal([])
  const isLoading = signal(true)
  const error = signal(null)

  // Cargar datos al montar
  effect(() => {
    api.get('users')
      .then(data => {
        users.set(data)
        isLoading.set(false)
      })
      .catch(err => {
        error.set(err.message)
        isLoading.set(false)
      })
  })

  return h('div', { className: 'dashboard' },
    h('h1', {}, 'Dashboard'),

    () => isLoading.get() && h('div', { className: 'loading' }, 'Cargando...'),
    () => error.get() && h('div', { className: 'error' }, error.get()),

    h('table', {},
      h('thead', {},
        h('tr', {},
          h('th', {}, 'ID'),
          h('th', {}, 'Nombre'),
          h('th', {}, 'Email')
        )
      ),
      h('tbody', {},
        () => users.get().map(user =>
          h('tr', { key: user.id },
            h('td', {}, String(user.id)),
            h('td', {}, user.name),
            h('td', {}, user.email)
          )
        )
      )
    )
  )
})
```

---

## 🎯 Resumen Rápido

```javascript
// 1. Crear señal
const count = signal(0)

// 2. Crear componente
define('Counter', () => {
  return h('div', {},
    h('p', {}, 'Contador: ', count),
    h('button', {
      onClick: () => count.set(count.get() + 1)
    }, '+1')
  )
})

// 3. Renderizar
renderApp('App', document.getElementById('app'))

// 4. Navegar
navigate('/counter')
```

---

> **Nota**: Este framework está en desarrollo activo. Algunas APIs pueden cambiar.

**¡Feliz codificación! 🚀**
