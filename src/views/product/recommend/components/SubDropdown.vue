<template>
  <b-dropdown
    variant="link"
    no-caret
    toggle-class="p-0"
  >
    <template #button-content>
      <svg class="ml-8" width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path fill-rule="evenodd" clip-rule="evenodd" d="M11 4.5C11 5.32843 10.3284 6 9.5 6C8.67157 6 8 5.32843 8 4.5C8 3.67157 8.67157 3 9.5 3C10.3284 3 11 3.67157 11 4.5ZM11 9.5C11 10.3284 10.3284 11 9.5 11C8.67157 11 8 10.3284 8 9.5C8 8.67157 8.67157 8 9.5 8C10.3284 8 11 8.67157 11 9.5ZM9.5 16C10.3284 16 11 15.3284 11 14.5C11 13.6716 10.3284 13 9.5 13C8.67157 13 8 13.6716 8 14.5C8 15.3284 8.67157 16 9.5 16Z" fill="#666666"/>
      </svg>
    </template>
    <b-dropdown-item  @click.stop="">
      <span class="align-middle">编辑</span>
    </b-dropdown-item>
    <b-dropdown-item  @click.stop="deleteFun">
      <span class="align-middle">移除</span>
    </b-dropdown-item>
  </b-dropdown>
</template>

<script>
  export default {
    methods: {
      deleteFun() {
        this.$bus.$emit('confirmModal', {
          visible: true,
          //确认要将该分组从菜单中移除？
          content: '确认要将该分组从菜单中移除？',
          confirmCallback: () => {

          },
        })
      }
    }
  }
</script>

<style lang="scss">

</style>
