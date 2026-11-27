import { useState } from 'react';
import Container from './Container';

const items = ['Главная', 'О нас', 'Услуги', 'Контакты'];

const Navigation = () => {
  const [active, setActive] = useState(items[0]);

  return (
    <nav className="navigation">
      <Container size="large" className="navigation__inner">
        <span className="logo">header</span>
        <ul>
          {items.map((item) => (
            <li key={item}>
              <a
                href="#"
                className={item === active ? 'active' : ''}
                onClick={(e) => {
                  e.preventDefault();
                  setActive(item);
                }}
              >
                {item}
              </a>
            </li>
          ))}
        </ul>
      </Container>
    </nav>
  );
};

export default Navigation;