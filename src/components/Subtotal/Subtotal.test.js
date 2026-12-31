import React from 'react';
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { StateProvider } from '../../State/StateProvider';
import reducer, { initialState } from '../../State/reducer';
import Subtotal from './Subtotal';

describe('Subtotal component', () => {
  afterEach(() => {
    cleanup();
  });

  it('renders total item count and formatted subtotal', () => {
    const testState = {
      ...initialState,
      basket: [
        { id: '1', title: 'Item A', price: '10.00', quantity: 2 },
        { id: '2', title: 'Item B', price: '5.50', quantity: 1 },
      ],
    };

    render(
      <MemoryRouter>
        <StateProvider initialState={testState} reducer={reducer}>
          <Subtotal />
        </StateProvider>
      </MemoryRouter>
    );

    expect(screen.getByText(/3 items/i)).toBeTruthy();
    expect(screen.getByText('$25.50')).toBeTruthy();
  });

  it('disables checkout button when basket is empty', () => {
    render(
      <MemoryRouter>
        <StateProvider initialState={{ ...initialState, basket: [] }} reducer={reducer}>
          <Subtotal />
        </StateProvider>
      </MemoryRouter>
    );

    const button = screen.getByRole('button', { name: /Proceed to Checkout/i });
    expect(button.disabled).toBe(true);
  });
});

