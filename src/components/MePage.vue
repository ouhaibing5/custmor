<template>
  <div class="placeholder-page">
    <header class="placeholder-header">
      <h1 class="placeholder-title">我的</h1>
    </header>
    <main class="placeholder-main">
      <router-link to="/me/dashboard" class="placeholder-link">
        <span class="material-icons placeholder-link-icon">dashboard</span>
        <span class="placeholder-link-text">销售看板</span>
        <span class="material-icons placeholder-link-arrow">chevron_right</span>
      </router-link>
      <router-link to="/follows" class="placeholder-link">
        <span class="material-icons placeholder-link-icon">history</span>
        <span class="placeholder-link-text">跟进记录</span>
        <span class="material-icons placeholder-link-arrow">chevron_right</span>
      </router-link>
      <p class="placeholder-text">个人中心，敬请期待</p>
    </main>
  </div>
</template>

<script setup lang="ts"></script>

<style scoped>
.placeholder-page {
  min-height: 100%;
  background-color: #f5f6f8;
}
.placeholder-header {
  padding: 12px 16px;
  background-color: #ffffff;
  border-bottom: 1px solid #eeeeee;
}
.placeholder-title {
  font-size: 18px;
  font-weight: 700;
  margin: 0;
  color: #333333;
}
.placeholder-main {
  padding: 24px 16px;
}
.placeholder-link {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 14px 16px;
  margin-bottom: 16px;
  background-color: #ffffff;
  border-radius: 12px;
  text-decoration: none;
  color: #333333;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);
  border: 1px solid rgba(0, 0, 0, 0.04);
}

.placeholder-link-icon {
  font-size: 22px;
  color: #4caf50;
}

.placeholder-link-text {
  flex: 1;
  font-size: 15px;
  font-weight: 500;
}

.placeholder-link-arrow {
  font-size: 20px;
  color: #999999;
}

.placeholder-text {
  font-size: 14px;
  color: #999999;
  margin: 0;
}
</style>
