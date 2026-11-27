import React from 'react';
import {
  Button as MuiButton,
  ButtonProps,
  CircularProgress,
} from '@mui/material';
import { styled } from '@mui/material/styles';

type CustomVariant = 'primary' | 'secondary' | 'danger' | 'contained' | 'outlined' | 'text';

const StyledButton = styled(MuiButton, {
  shouldForwardProp: (prop) => prop !== 'loading' && prop !== 'customVariant',
})<{ loading?: boolean; customVariant?: CustomVariant }>(({ theme, loading, customVariant }) => ({
  position: 'relative',
  minWidth: loading ? 80 : 'auto',

  ...(customVariant === 'primary' && {
    backgroundColor: theme.palette.primary.main,
    color: theme.palette.primary.contrastText,
    '&:hover': {
      backgroundColor: theme.palette.primary.dark,
    },
  }),

  ...(customVariant === 'secondary' && {
    backgroundColor: theme.palette.secondary.main,
    color: theme.palette.secondary.contrastText,
    '&:hover': {
      backgroundColor: theme.palette.secondary.dark,
    },
  }),

  ...(customVariant === 'danger' && {
    backgroundColor: theme.palette.error.main,
    color: theme.palette.error.contrastText,
    '&:hover': {
      backgroundColor: theme.palette.error.dark,
    },
  }),

  '&:disabled': {
    opacity: 0.6,
    cursor: 'not-allowed',
  },
}));

interface CustomButtonProps extends Omit<ButtonProps, 'variant'> {
  variant?: CustomVariant;
  loading?: boolean;
  loadingText?: string;
  fullWidth?: boolean;
}

const CustomButton: React.FC<CustomButtonProps> = ({
  variant = 'primary',
  loading = false,
  loadingText,
  children,
  disabled,
  fullWidth = false,
  startIcon,
  endIcon,
  ...props
}) => {
  const isDisabled = disabled || loading;

  const getMuiVariant = (customVariant: CustomVariant): 'contained' | 'outlined' | 'text' => {
    if (customVariant === 'primary' || customVariant === 'secondary' || customVariant === 'danger') {
      return 'contained';
    }
    return customVariant;
  };

  return (
    <StyledButton
      variant={getMuiVariant(variant)}
      customVariant={variant}
      loading={loading}
      disabled={isDisabled}
      fullWidth={fullWidth}
      startIcon={loading ? undefined : startIcon}
      endIcon={loading ? undefined : endIcon}
      {...props}
    >
      {loading ? (
        <>
          <CircularProgress
            size={20}
            color="inherit"
            sx={{
              mr: 1,
              animationDuration: '0.7s',
            }}
          />
          {loadingText || 'Загрузка...'}
        </>
      ) : (
        children
      )}
    </StyledButton>
  );
};

export default CustomButton;
