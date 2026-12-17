import { NavLink, Outlet } from 'react-router'

export default function Layout() {
  return (
    <>
      <header>
        <h1>Bank Sampah</h1>
        <nav>
          <NavLink to="/" end>
            Setoran
          </NavLink>
          <NavLink to="/pos-bank-sampah">Pos Bank Sampah</NavLink>
        </nav>
        <span style={{ marginLeft: 'auto' }}>
          Olivia Wijaya · 2428240099 · SI5B
        </span>
      </header>
      <main>
        <Outlet />
      </main>
    </>
  )
}
