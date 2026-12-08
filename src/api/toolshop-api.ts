import { APIRequestContext, APIResponse, expect } from '@playwright/test';
import { Cart, Category, LoginResponse, Paginated, Product } from './types';

type Query = Record<string, string | number>;

export class ToolshopApi {
  constructor(private readonly request: APIRequestContext) {}

  getProductsRaw(params: Query = {}): Promise<APIResponse> {
    return this.request.get('/products', { params });
  }

  async getProducts(params: Query = {}): Promise<Paginated<Product>> {
    return this.json(await this.getProductsRaw(params));
  }

  async searchProducts(q: string): Promise<Paginated<Product>> {
    return this.json(await this.request.get('/products/search', { params: { q } }));
  }

  getProductRaw(id: string): Promise<APIResponse> {
    return this.request.get(`/products/${id}`);
  }

  async getProduct(id: string): Promise<Product> {
    return this.json(await this.getProductRaw(id));
  }

  async getCategories(): Promise<Category[]> {
    return this.json(await this.request.get('/categories'));
  }

  async findProduct(predicate: (p: Product) => boolean, maxPages = 5): Promise<Product> {
    for (let page = 1; page <= maxPages; page++) {
      const { data, last_page } = await this.getProducts({ page });
      const found = data.find(predicate);
      if (found) return found;
      if (page >= last_page) break;
    }
    throw new Error('В каталоге не найден товар, подходящий под условие теста');
  }

  async createCart(): Promise<string> {
    const response = await this.request.post('/carts');
    expect(response.status(), 'POST /carts').toBe(201);
    return (await response.json()).id;
  }

  addToCartRaw(cartId: string, productId: string, quantity: number): Promise<APIResponse> {
    return this.request.post(`/carts/${cartId}`, { data: { product_id: productId, quantity } });
  }

  async addToCart(cartId: string, productId: string, quantity: number): Promise<void> {
    await this.json(await this.addToCartRaw(cartId, productId, quantity));
  }

  getCartRaw(cartId: string): Promise<APIResponse> {
    return this.request.get(`/carts/${cartId}`);
  }

  async getCart(cartId: string): Promise<Cart> {
    return this.json(await this.getCartRaw(cartId));
  }

  updateQuantityRaw(cartId: string, productId: string, quantity: number): Promise<APIResponse> {
    return this.request.put(`/carts/${cartId}/product/quantity`, {
      data: { product_id: productId, quantity },
    });
  }

  removeFromCartRaw(cartId: string, productId: string): Promise<APIResponse> {
    return this.request.delete(`/carts/${cartId}/product/${productId}`);
  }

  loginRaw(email?: string, password?: string): Promise<APIResponse> {
    return this.request.post('/users/login', { data: { email, password } });
  }

  async login(email: string, password: string): Promise<LoginResponse> {
    return this.json(await this.loginRaw(email, password));
  }

  getAuthorized(path: string, token?: string): Promise<APIResponse> {
    return this.request.get(path, {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    });
  }

  private async json<T>(response: APIResponse): Promise<T> {
    expect(response.status(), `${response.url()} -> ${response.status()}`).toBe(200);
    return (await response.json()) as T;
  }
}
