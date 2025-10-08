import React from 'react';
import { Link, NavLink, Route, Routes } from 'react-router-dom';
import { ListView } from './views/ListView';
import { GalleryView } from './views/GalleryView';
import { DetailView } from './views/DetailView';
import { ListStoreProvider } from './store/ListStore';

const App: React.FC = () => {
  return (
    <ListStoreProvider>
      <header className="header">
        <div className="headerInner container">
          <Link to="/" className="brand">Chicago Art Viewer</Link>
          <nav className="nav">
            <NavLink to="/" end className={() => 'button'}>List</NavLink>
            <NavLink to="/gallery" className={() => 'button'}>Gallery</NavLink>
          </nav>
        </div>
      </header>
      <main>
        <Routes>
          <Route path="/" element={<ListView />} />
          <Route path="/gallery" element={<GalleryView />} />
          <Route path="/detail/:id" element={<DetailView />} />
        </Routes>
      </main>
    </ListStoreProvider>
  );
};

export default App;
