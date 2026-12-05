// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, expect, it } from 'vitest';
import About from './About';

afterEach(cleanup);

it('identifica WCAG 2.2 AA como objetivo y no como conformidad acreditada', () => {
  render(<About />);
  expect(screen.getByText(/objetivo de cumplir WCAG 2\.2 AA/)).toBeTruthy();
  expect(screen.getByText(/conformidad completa aún no acreditada/)).toBeTruthy();
  expect(screen.queryByText(/WCAG 2\.1 AA/)).toBeNull();
});
