import axios, { type AxiosInstance, type AxiosError } from "axios";
import { API_CONFIG, API_ENDPOINTS } from "@constants/api";
import type { ApiResponse, OrderReceipt, Product, ShippingQuote, StoreInfo } from "@/types";

/**
 * Serviço de API centralizado
 * Gerencia todas as chamadas HTTP da aplicação
 */

class ApiService {
  private axiosInstance: AxiosInstance;

  constructor() {
    this.axiosInstance = axios.create({ 
      baseURL: API_CONFIG.BASE_URL,
      timeout: API_CONFIG.TIMEOUT,
      headers: {
        "Content-Type": "application/json",
      },
    });
  }

  /**
   * GET - Buscar dados
   */
  async get<T = any>(
    url: string,
    config?: any
  ): Promise<ApiResponse<T>> {
    try {
      const response = await this.axiosInstance.get<T>(url, config);
      return {
        success: true,
        data: response.data,
      };
    } catch (error) {
      return this.handleError(error);
    }
  }

  /**
   * POST - Criar dados
   */
  async post<T = any>(
    url: string,
    data?: any,
    config?: any
  ): Promise<ApiResponse<T>> {
    try {
      const response = await this.axiosInstance.post<T>(url, data, config);
      return {
        success: true,
        data: response.data,
      };
    } catch (error) {
      return this.handleError(error);
    }
  }

  /**
   * PUT - Atualizar dados completos
   */
  async put<T = any>(
    url: string,
    data?: any,
    config?: any
  ): Promise<ApiResponse<T>> {
    try {
      const response = await this.axiosInstance.put<T>(url, data, config);
      return {
        success: true,
        data: response.data,
      };
    } catch (error) {
      return this.handleError(error);
    }
  }

  /**
   * PATCH - Atualizar dados parciais
   */
  async patch<T = any>(
    url: string,
    data?: any,
    config?: any
  ): Promise<ApiResponse<T>> {
    try {
      const response = await this.axiosInstance.patch<T>(url, data, config);
      return {
        success: true,
        data: response.data,
      };
    } catch (error) {
      return this.handleError(error);
    }
  }

  /**
   * DELETE - Remover dados
   */
  async delete<T = any>(
    url: string,
    config?: any
  ): Promise<ApiResponse<T>> {
    try {
      const response = await this.axiosInstance.delete<T>(url, config);
      return {
        success: true,
        data: response.data,
      };
    } catch (error) {
      return this.handleError(error);
    }
  }

  /**
   * Tratamento centralizado de erros
   */
  private handleError(error: any): ApiResponse<any> {
    const axiosError = error as AxiosError;
    const message = axiosError.response?.data as any;

    return {
      success: false,
      error: message?.error || "Erro ao conectar com o servidor",
      message: message?.message || axiosError.message,
    };
  }
}

// Exportar instância única do serviço
export const apiService = new ApiService();

/**
 * Endpoints específicos para produtos
 */
export const productService = {
  getAll: async (params?: any) => {
    return apiService.get<Product[]>(API_ENDPOINTS.PRODUCTS, { params });
  },
  getById: async (id: string) => {
    return apiService.get<Product>(API_ENDPOINTS.PRODUCT_DETAIL(encodeURIComponent(id)));
  },
};

/**
 * Endpoints específicos para pedidos
 */
export const orderService = {
  getById: async (id: string) => {
    return apiService.get<OrderReceipt>(API_ENDPOINTS.ORDER_DETAIL(encodeURIComponent(id)));
  },
  create: async (data: any) => {
    return apiService.post<OrderReceipt>(API_ENDPOINTS.CREATE_ORDER, data);
  },
};

/**
 * Endpoints específicos para contato
 */
export const contactService = {
  send: async (data: any) => {
    return apiService.post(API_ENDPOINTS.CONTACT, data);
  },
};


/**
 * Dados da loja e frete
 */
export const storeService = {
  getInfo: async () => apiService.get<StoreInfo>(API_ENDPOINTS.STORE),
  quoteShipping: async (zip: string) =>
    apiService.get<ShippingQuote>(API_ENDPOINTS.SHIPPING, { params: { zip } }),
};
