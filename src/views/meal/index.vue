<template>
  <SubMenu :options="options" posClass="mealPos" containerId="mealPosContainer"></SubMenu>
</template>

<script>
  import SubMenu from '../sub-menu/index'

  export default {
    components: {
      SubMenu
    },
    data() {
      this.options = [
        {
          menus: {
            id: 1,
            type: 'meal',
            label: '菜单管理'
          },
          list: [
            {
              label: '菜单管理（推荐）',
              remark: '支持菜单一站式管理，提高工作效率'
            },
            {
              label: '菜单管理（列表）',
              remark: '提供菜单、显示分组、餐品、口味加料库便捷式管理系统'
            }
          ]
        },
        {
          menus: {
            id: 2,
            type: 'action',
            label: '批量操作'
          },
          list: [
            {
              label: '价格修改',
              remark: '支持批量修改菜单中的餐品的价格'
            },
            {
              label: '导入/导出',
              remark: '支持批量导入导出菜单、显示分组、餐品、口味加料库'
            },
            {
              label: '修改税',
              remark: '支持批量修改餐品的税'
            },
            {
              label: '修改餐品描述',
              remark: '支持批量修改餐品的描述'
            }
          ]
        },
        {
          menus: {
            id: 3,
            type: 'setting',
            label: '设置'
          },
          list: [
            {
              label: '销售分类',
              remark: '销售分类作用于报表中，用来区分餐品销售情况'
            }
          ]
        }
      ]
      return {

      }
    }
  }

</script>

<style lang="scss" scoped>

</style>
