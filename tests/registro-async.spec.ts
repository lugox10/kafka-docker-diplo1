import { test, expect } from '@playwright/test';
import { RegistroPage } from './pages/RegistroPage';

test.describe('Registro de usuario', () => {

  let registroPage: RegistroPage;

  test.beforeEach(async ({ page }) => {
    registroPage = new RegistroPage(page);
    await registroPage.goto();
  });

  test('debe mostrar el heading principal al cargar', async () => {
    await expect(registroPage.heading).toBeVisible();
  });

  test('debe mostrar estado PENDIENTE inmediatamente tras enviar el formulario', async () => {
    await registroPage.registrar(
      'carlos andres lugo mesa',
      'andreslugo@ias.com.co',
      'test'
    );
    await expect(registroPage.statusText).toHaveText(/PENDIENTE/);
  });

  test('registro asíncrono debe terminar en estado APROBADO', async () => {
    const ts = Date.now();
    const nombre = `Usuario${ts}`;
    const email = `user${ts}@test.com`;

    await registroPage.registrar(nombre, email, 'Test123!');
    const estadoFinal = await registroPage.esperarEstadoFinal(10000);
    expect(estadoFinal).toBe('APROBADO');
  });

  test('no debe registrar si los campos están vacíos', async () => {
    await registroPage.botonRegistrar.click();
    const estado = await registroPage.obtenerEstado();
    expect(estado).not.toBe('PENDIENTE');
    expect(estado).not.toBe('APROBADO');
  });
});