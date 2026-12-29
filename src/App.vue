
<script setup>
import routes from './routes'

const initialUrl = window.location.pathname || '/'
</script>

<template>
  <f7-app>
    <f7-view main :url="initialUrl" :routes="routes" />
  </f7-app>
</template>
