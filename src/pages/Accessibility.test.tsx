// @vitest-environment jsdom
import React from 'react';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, expect, it } from 'vitest';
import Accessibility from './Accessibility';

afterEach(cleanup);

it('distingue el objetivo WCAG de una certificación comprobada', () => {
  render(<Accessibility />);
  expect(screen.getByText('WCAG 2.2 AA')).toBeTruthy();
  expect(screen.getByText(/no se ha acreditado la conformidad completa/i)).toBeTruthy();
  expect(screen.queryByText('Cumplimiento completo')).toBeNull();
  expect(screen.queryByText('Requisitos cubiertos')).toBeNull();
});

it('no presenta pruebas con lectores de pantalla como efectuadas', () => {
  render(<Accessibility />);
  fireEvent.mouseDown(screen.getByRole('tab', { name: 'Lectores' }), { button: 0, ctrlKey: false });
  expect(screen.getByText(/pendiente de verificación con lectores de pantalla/i)).toBeTruthy();
  expect(screen.queryAllByText(/completamente compatible/i)).toHaveLength(0);
});

it('ofrece instrucciones reales de teclado sin anunciar atajos inexistentes', () => {
  render(<Accessibility />);
  fireEvent.mouseDown(screen.getByRole('tab', { name: 'Teclado' }), { button: 0, ctrlKey: false });
  expect(screen.getByText(/Saltar al contenido principal/)).toBeTruthy();
  expect(screen.queryByText('Alt + 1')).toBeNull();
  expect(screen.queryByText('Alt + 2')).toBeNull();
  expect(screen.queryByText('Alt + 3')).toBeNull();
});

it('conserva el canal de reporte y distingue la revisión pendiente', () => {
  render(<Accessibility />);
  expect(screen.getByText('Herramientas previstas para la revisión')).toBeTruthy();
  expect(screen.getByText('Pruebas con usuarios pendientes')).toBeTruthy();
  expect(screen.getByRole('link', { name: 'dev@izignamx.com' }).getAttribute('href')).toMatch(/^mailto:dev@izignamx\.com/);
});
