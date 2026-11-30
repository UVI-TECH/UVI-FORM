import React from "react";
import "./HomeMap.module.css";


const HomeMap = () => {
  return (
    <main>
      <section className="Main">
        <h2>Tu espacio digital</h2>
      <form action="">
        <label htmlFor="name">ID/Cédula</label>
        <input type="number" id="name" placeholder="0000000000" />
  <label htmlFor="name">Rol Universitario</label>
        <select id="pet-select">

      <option value="">Selecciona tu rol</option>
      <option value="cat">
        <span className="icon" aria-hidden="true">🐱</span>
        <span className="option-label">Cat</span>
      </option>
      <option value="dog">
        <span className="icon" aria-hidden="true">🐶</span>
        <span className="option-label">Dog</span>
      </option>
    
    </select>
        <button>Empezar</button>

      </form>        <p>Al continuar, aceptas que la información se
almacene de forma cifrada en la memoria de tu
terminal.</p>      </section>
    </main>
  );
};

export default HomeMap;
