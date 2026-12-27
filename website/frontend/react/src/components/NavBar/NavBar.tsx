import styles from './NavBar.module.css'

interface NavBarProps {
  pages: Array<string>;
  activeIndex: number;
  onPageChange: (newPageIndex: number) => void;
}

interface PageLinkProps {
  active: boolean;
  text: string;
  onClick: () => void;
}

function NavBar({ pages, activeIndex, onPageChange }: NavBarProps) {
  return (
    <nav>
      <ul>
        {pages.map((page, index) => (
          <PageLink 
            active={index == activeIndex}
            text={page}
            onClick={() => onPageChange(index)}
            key={index}
          />)
        )}
      </ul>
    </nav>
  );
}

function PageLink({ active, text, onClick}: PageLinkProps) {
  return (
    <li
      className={active ? styles.active : ''}
      onClick={onClick}
    >
      {text}
    </li>
  );
}

export default NavBar;