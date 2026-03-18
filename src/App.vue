<template>
  <router-view />
</template>

<script setup lang="ts"></script>

<style scoped>
/* 保持全局背景为白色，移动端友好 */
:host {
  display: block;
  min-height: 100vh;
  background-color: #ffffff;
}
</style>

