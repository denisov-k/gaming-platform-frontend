import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter, Routes, Route } from "react-router";
import Config from './utils/Config'
import './index.css';
import Layout from './layouts';
import Home from './views/Home'
import Auth from './views/Auth'

const root = ReactDOM.createRoot(document.getElementById('root'));

Config.init().then(() => {
  root.render(
    <React.StrictMode>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Layout />}>
            <Route index element={<Home />} />
            <Route path="auth" element={<Auth />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </React.StrictMode>
  );
})

