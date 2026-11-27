const Container = ({ children, size = 'medium', className = '' }) => (
  <div className={`container container--${size} ${className}`}>
    {children}
  </div>
);

export default Container;