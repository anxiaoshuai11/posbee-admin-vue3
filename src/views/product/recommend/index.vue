<template>
  <div class="recommend">
    <Menu></Menu>
    <GroupDetail></GroupDetail>
  </div>
</template>

<script>
  import Menu from './components/Menu'
  import GroupDetail from './components/GroupDetail'
  export default {
    components: {
      Menu,
      GroupDetail
    }
  }

</script>

<style lang="scss" scoped>
  .recommend{
    width: 100%;
    height: calc(100vh - 10rem);
    background-color: #ffffff;
    display: flex;
  }
</style>
