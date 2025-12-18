<template>
  <nav class="navbar">
    <div class="logo">🎨 VuePalette</div>
    <div class="links">
      <router-link to="/">Generator</router-link>
      <router-link to="/library">Library</router-link>
    </div>
  </nav>
  <router-view />
</template>

<style>
/* Global CSS Reset */
* { margin: 0; padding: 0; box-sizing: border-box; }
body { font-family: 'Inter', sans-serif; background: #fdfdfd; color: #333; }
.navbar {
  height: 60px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0 40px;
  background: white;
  border-bottom: 1px solid #eee;
}
.logo { font-weight: 800; font-size: 1.2rem; letter-spacing: -0.5px; }
.links a {
  margin-left: 20px;
  text-decoration: none;
  color: #666;
  font-weight: 500;
}
.links a.router-link-active { color: #000; }
</style>