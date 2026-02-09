<template>
  <div class="root-layout">
    <router-view />
  </div>
</template>

<script setup>
</script>

<style>
html, body, #app, .root-layout {
  height: 100%;
  margin: 0;
  padding: 0;
  overflow: hidden;
}

.root-layout {
  display: flex;
  flex-direction: column;
  min-height: 100vh;
  background: #f4f7fa;
}
.router-view {
  flex: 1 1 auto;
}
</style>