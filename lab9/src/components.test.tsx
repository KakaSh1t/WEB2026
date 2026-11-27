import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { createTheme, ThemeProvider } from '@mui/material/styles';
import '@testing-library/jest-dom';
import CustomButton from './CustomButton';

const theme = createTheme();

const renderButton = (children: React.ReactNode) =>
  render(<ThemeProvider theme={theme}>{children}</ThemeProvider>);

describe('CustomButton', () => {
  it('renders its content with default props', () => {
    renderButton(<CustomButton>Кнопка</CustomButton>);

    expect(screen.getByRole('button', { name: 'Кнопка' })).toHaveAttribute('type', 'button');
  });

  it('calls onClick when clicked', () => {
    const handleClick = jest.fn();
    renderButton(<CustomButton onClick={handleClick}>Нажми</CustomButton>);

    fireEvent.click(screen.getByRole('button'));

    expect(handleClick).toHaveBeenCalledTimes(1);
  });

  it('does not call onClick when disabled', () => {
    const handleClick = jest.fn();
    renderButton(<CustomButton disabled onClick={handleClick}>Нажми</CustomButton>);

    const button = screen.getByRole('button');
    fireEvent.click(button);

    expect(button).toBeDisabled();
    expect(handleClick).not.toHaveBeenCalled();
  });

  it('shows a spinner and custom text while loading', () => {
    renderButton(
      <CustomButton loading loadingText="Подождите">
        Нажми
      </CustomButton>,
    );

    expect(screen.getByRole('button')).toBeDisabled();
    expect(screen.getByRole('button')).toHaveTextContent('Подождите');
    expect(screen.getByRole('progressbar')).toBeInTheDocument();
  });

  it('applies the selected variant', () => {
    renderButton(<CustomButton variant="danger">Удалить</CustomButton>);

    expect(screen.getByRole('button')).toHaveStyle({ backgroundColor: theme.palette.error.main });
  });

  it('supports full width', () => {
    renderButton(<CustomButton fullWidth>Кнопка</CustomButton>);

    expect(screen.getByRole('button')).toHaveStyle({ width: '100%' });
  });

  it('forwards accessibility attributes', () => {
    renderButton(<CustomButton aria-label="Доступная кнопка">Кнопка</CustomButton>);

    expect(screen.getByRole('button', { name: 'Доступная кнопка' })).toBeInTheDocument();
  });
});
