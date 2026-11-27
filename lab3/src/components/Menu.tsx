import type { Lab } from '../labs';

interface MenuProps {
  labs: Lab[];
  activeId: number;
  onSelect: (id: number) => void;
}

const Menu = ({ labs, activeId, onSelect }: MenuProps) => (
  <nav className="menu">
    <ul>
      {labs.map((lab) => (
        <li key={lab.id}>
          <button
            className={lab.id === activeId ? 'active' : ''}
            onClick={() => onSelect(lab.id)}
          >
            <strong>Лабораторная работа {lab.id}</strong>
            <span>{lab.name}</span>
          </button>
        </li>
      ))}
    </ul>
  </nav>
);

export default Menu;
