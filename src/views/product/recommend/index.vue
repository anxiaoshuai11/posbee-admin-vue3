<template>
  <div class="recommend">
    <Menu></Menu>
  </div>
</template>

<script>
  import Menu from './components/Menu'
  export default {
    components: {
      Menu
    }
  }

</script>

<style lang="scss" scoped>
  .recommend{
    width: 100%;
    height: calc(100vh - 10rem);
    background-color: #ffffff;
  }
</style>
