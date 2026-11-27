import { useState } from 'react';

const Navigation = ({ items }: { items: string[] }) => {
  const [active, setActive] = useState(items[0]);

  return (
    <nav className="navigation">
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
    </nav>
  );
};

export default Navigation;
