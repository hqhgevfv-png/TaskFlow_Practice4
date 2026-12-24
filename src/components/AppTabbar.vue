
<script setup>
defineProps({
  active: {
    type: String,
    default: 'home'
  }
})
</script>

<template>
  <f7-toolbar tabbar labels bottom class="tf3-tabbar">
    <f7-link
      href="/"
      tab-link
      :tab-link-active="active === 'home'"
    >
      <span class="toolbar-label">Головна</span>
    </f7-link>

    <f7-link
      href="/tasks/"
      tab-link
      :tab-link-active="active === 'tasks'"
    >
      <span class="toolbar-label">Завдання</span>
    </f7-link>
  </f7-toolbar>
</template>
