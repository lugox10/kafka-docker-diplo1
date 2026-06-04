import { Page, Locator } from '@playwright/test';

export class RegistroPage {
  readonly page: Page;
  readonly heading: Locator;
  readonly nombreInput: Locator;
  readonly emailInput: Locator;
  readonly passwordInput: Locator;
  readonly botonRegistrar: Locator;
  readonly statusText: Locator;

  constructor(page: Page) {
    this.page = page;
    this.heading       = page.getByRole('heading', { name: 'Lite Bank - Registro de' });
    this.nombreInput   = page.getByRole('textbox', { name: 'Nombre completo' });
    this.emailInput    = page.getByRole('textbox', { name: 'Correo electrónico' });
    this.passwordInput = page.getByRole('textbox', { name: 'Contraseña' });
    this.botonRegistrar = page.getByRole('button', { name: 'Registrar' });
    this.statusText    = page.getByText('Estado:', { exact: false });
  }

  async goto() {
    await this.page.goto('http://localhost:5173/');
  }

  async registrar(nombre: string, email: string, password: string) {
    await this.nombreInput.fill(nombre);
    await this.emailInput.fill(email);
    await this.passwordInput.fill(password);
    await this.botonRegistrar.click();
  }

  async obtenerEstado(): Promise<string> {
    const textoCompleto = await this.statusText.textContent();
    return textoCompleto?.replace('Estado:', '').trim() ?? '';
  }

  /**
   * Espera a que el estado sea APROBADO o ERROR_TIMEOUT.
   * Hace polling cada 500ms hasta el timeout indicado.
   */
  async esperarEstadoFinal(timeoutMs = 10000): Promise<string> {
    const start = Date.now();
    let ultimoEstado = '';
    while (Date.now() - start < timeoutMs) {
      ultimoEstado = await this.obtenerEstado();
      if (ultimoEstado === 'APROBADO' || ultimoEstado === 'ERROR_TIMEOUT') {
        return ultimoEstado;
      }
      await this.page.waitForTimeout(500);
    }
    throw new Error(`Timeout esperando estado final. Último estado: ${ultimoEstado}`);
  }
}