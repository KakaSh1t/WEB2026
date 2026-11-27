import Navigation from './Navigation';

const Layout = ({ children }) => (
  <div className="app">
    <Navigation />
    <main className="main">{children}</main>
    <footer className="footer">footer</footer>
  </div>
);

export default Layout;