<template>
  <div class="recommend">
    <GroupMenu></GroupMenu>
  </div>
</template>

<script>
  import GroupMenu from './components/GroupMenu'
  export default {
    components: {
      GroupMenu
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
