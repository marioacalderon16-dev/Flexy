/**
 * src/shared/utils/logger.js
 * 
 * Persistencia minimalista de signals en localStorage
 */

import { effect } from '@core/signal.js'
import { logger } from '@shared/utils/logger.js'

export function persist(key, signal, options = {}) {
    const {
        storage = localStorage,
        onError = (error) => logger.error(`[persist] Error con "${key}":`, error)
    } = options
  
    const storageName = storage === localStorage ? 'localStorage' : 'sessionStorage'
    
    // 1. Cargar valor inicial desde storage
    try {
        const raw = storage.getItem(key)
        if (raw) {
            const value = JSON.parse(raw)
            signal.set(value)
            logger.debug(`[persist] "${key}" cargado desde ${storageName}`)
        }
    } catch (error) {
        onError(error)
    }
    
    // 2. Guardar automáticamente al cambiar
    effect(() => {
        const value = signal.get()
        
        try {
            if (value === undefined || value === null) {
                storage.removeItem(key)
            } else {
                storage.setItem(key, JSON.stringify(value))
            }
        } catch (error) {
            onError(error)
        }
    })
}

export function persistSession(key, signal, options = {}) {
    return persist(key, signal, { ...options, storage: sessionStorage })
}

export function clearPersisted(key, storage = localStorage) {
    try {
        storage.removeItem(key)
        logger.debug(`[persist] "${key}" eliminado`)
    } catch (error) {
        logger.warn(`[persist] Error al eliminar "${key}":`, error)
    }
}

export function hasPersisted(key, storage = localStorage) {
    try {
        return storage.getItem(key) !== null
    } catch {
        return false
    }
}