<template>
  <div class="layout-with-nav">
    <main class="layout-main">
      <router-view />
    </main>
    <nav class="bottom-nav" aria-label="主导航">
      <router-link to="/leads" class="bottom-nav-item" active-class="bottom-nav-item-active">
        <span class="material-icons bottom-nav-icon">contact_page</span>
        <span class="bottom-nav-label">线索</span>
      </router-link>
      <router-link to="/customers" class="bottom-nav-item" active-class="bottom-nav-item-active">
        <span class="material-icons bottom-nav-icon">group</span>
        <span class="bottom-nav-label">客户</span>
      </router-link>
      <router-link to="/contracts" class="bottom-nav-item" active-class="bottom-nav-item-active">
        <span class="material-icons bottom-nav-icon">description</span>
        <span class="bottom-nav-label">签约</span>
      </router-link>
      <router-link to="/fieldwork" class="bottom-nav-item" active-class="bottom-nav-item-active">
        <span class="material-icons bottom-nav-icon">pin_drop</span>
        <span class="bottom-nav-label">外勤</span>
      </router-link>
      <router-link to="/me" class="bottom-nav-item" active-class="bottom-nav-item-active">
        <span class="material-icons bottom-nav-icon">person</span>
        <span class="bottom-nav-label">我的</span>
      </router-link>
    </nav>
  </div>
</template>

<script setup lang="ts"></script>

<style scoped>
.layout-with-nav {
  display: flex;
  flex-direction: column;
  min-height: 100vh;
  background-color: var(--color-bg-page);
}

.layout-main {
  flex: 1;
  min-height: 0;
}

.bottom-nav {
  flex-shrink: 0;
  height: calc(var(--bottom-nav-height) + env(safe-area-inset-bottom, 0));
  padding-bottom: env(safe-area-inset-bottom, 0);
  display: flex;
  align-items: center;
  justify-content: space-around;
  background-color: var(--color-bg-card);
  border-top: 1px solid var(--color-border-soft);
}

.bottom-nav-item {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 2px;
  padding: 6px 0;
  color: var(--color-text-muted);
  text-decoration: none;
  font-size: 11px;
  transition: color 0.2s;
}

.bottom-nav-item-active {
  color: var(--color-primary);
}

.bottom-nav-icon {
  font-size: 24px;
}

.bottom-nav-label {
  font-size: 11px;
  line-height: 1.2;
}
</style>
