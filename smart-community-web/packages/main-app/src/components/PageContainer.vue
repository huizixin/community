<template>
  <div class="page-container">
    <div class="content-wrapper">
      <slot />
    </div>
  </div>
</template>

<script setup lang="ts">
// 页面容器组件，提供统一的页面布局
</script>

<style scoped>
.page-container {
  padding: 24px;
  min-height: 100%;
  background: var(--theme-bg-secondary);
  overflow-y: auto;
}

.content-wrapper {
  max-width: 1400px;
  margin: 0 auto;
  width: 100%;
}

/* 响应式布局 */
@media (max-width: 1200px) {
  .page-container {
    padding: 16px;
  }
}

@media (max-width: 768px) {
  .page-container {
    padding: 12px;
  }
}

@media (max-width: 480px) {
  .page-container {
    padding: 8px;
  }
}
</style>