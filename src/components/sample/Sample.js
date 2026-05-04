/**
 * src/components/sample/Sample.js
 * 
 * Componente inicial
 */

import { define } from '@components/Component.js'
import { h } from '@features/dom/dom.js'

define('Sample', () => {
    return h('text', {}, 'Hola Mundo!')
})