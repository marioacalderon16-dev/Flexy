/**
 * src/components/sample/Sample.js
 * 
 * Componente inicial
 */

import { define } from '@components/Component.js'
import { h } from '@core/dom.js'

define('Sample', () => {
    return h('text', {}, 'Hola Mundo!')
})