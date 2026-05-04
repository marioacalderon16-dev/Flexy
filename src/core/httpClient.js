/**
 * src/core/httpClient.js
 * 
 * Un cliente HTTP flexible y configurable.
 */

export class HttpClient {
    /**
     * @param {Object} config - La configuración del cliente.
     * @param {string} config.baseUrl - La URL base para todas las peticiones.
     * @param {Object} [config.headers={}] - Cabeceras por defecto para todas las peticiones.
     * @param {Object} [config.auth=null] - Configuración de autenticación.
     * @param {string} [config.auth.type='Bearer'] - El tipo de autenticación (ej. 'Bearer', 'ApiKey').
     * @param {Function} [config.auth.tokenGetter] - Una función que retorna el token de autenticación.
     */
    constructor({
        baseUrl,
        headers = {},
        auth = null
    }) {
        if (!baseUrl) {
            throw new Error('HttpClient requiere una baseUrl en la configuración.')
        }

        this.baseUrl = baseUrl.replace(/\/$/, '') // Elimina la barra final si existe
        this.defaultHeaders = {
            'Content-Type': 'application/json',
            ...headers,
        }
        this.authConfig = auth
    }

    /**
     * Construye la URL completa para la petición.
     * @param {string} endpoint - El endpoint de la API.
     * @returns {string} La URL completa.
     */
    _buildUrl(endpoint) {
        return `${this.baseUrl}/${endpoint.replace(/^\//, '')}` // Elimina la barra inicial si existe
    }

    /**
     * Construye las cabeceras para la petición, incluyendo la de autenticación si es necesario.
     * @param {Object} [customHeaders={}] - Cabeceras adicionales para esta petición.
     * @returns {Object} El objeto de cabeceras completo.
     */
    _buildHeaders(customHeaders = {}) {
        const headers = {
            ...this.defaultHeaders,
            ...customHeaders
        }

        if (this.authConfig && this.authConfig.tokenGetter) {
            const token = this.authConfig.tokenGetter()
            if (token) {
                const authType = this.authConfig.type || 'Bearer'
                headers['Authorization'] = `${authType} ${token}`
            }
        }

        return headers
    }

    /**
     * Realiza una petición HTTP.
     * @param {string} method - El método HTTP (GET, POST, etc.).
     * @param {string} endpoint - El endpoint de la API.
     * @param {Object} [options={}] - Opciones de la petición.
     * @param {Object} [options.data=null] - El cuerpo de la petición.
     * @param {Object} [options.headers={}] - Cabeceras adicionales.
     * @returns {Promise<any>} Una promesa que resuelve con los datos de la respuesta.
     */
    async request(method, endpoint, {
        data = null,
        headers = {}
    } = {}) {
        const config = {
            method,
            headers: this._buildHeaders(headers),
        }

        if (data && ['POST', 'PUT', 'PATCH'].includes(method.toUpperCase())) {
            config.body = JSON.stringify(data)
        }

        try {
            const response = await fetch(this._buildUrl(endpoint), config)

            // Lanza un error si la respuesta no es exitosa (2xx)
            if (!response.ok) {
                let errorInfo
                try {
                    errorInfo = await response.json()
                } catch {
                    errorInfo = {
                        message: `HTTP error! status: ${response.status}`
                    }
                }
                throw new Error(errorInfo.message || `Error HTTP: ${response.status}`)
            }

            // Si no hay contenido (ej. 204 No Content), devuelve null
            if (response.status === 204) {
                return null
            }

            return await response.json()
        } catch (error) {
            console.error(`[HttpClient] Error en ${method} ${endpoint}:`, error)
            throw error // Relanza el error para que el manejador lo capture
        }
    }

    // Métodos de conveniencia
    get(endpoint, headers) {
        return this.request('GET', endpoint, {
            headers
        })
    }

    post(endpoint, data, headers) {
        return this.request('POST', endpoint, {
            data,
            headers
        })
    }

    put(endpoint, data, headers) {
        return this.request('PUT', endpoint, {
            data,
            headers
        })
    }

    patch(endpoint, data, headers) {
        return this.request('PATCH', endpoint, {
            data,
            headers
        })
    }

    delete(endpoint, headers) {
        return this.request('DELETE', endpoint, {
            headers
        })
    }

    options(endpoint, headers) {
        return this.request('OPTIONS', endpoint, {
            headers
        })
    }
}