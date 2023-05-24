<template>
  <PSidebar
    style="background-color: #ffffff"
    :visible.sync="visible"
    title="导入导出"
    :cancelFun="closePopup"
  >
    <div class="pt-20 popWrp">
      <Tab :tabArr.sync="tabArr" :activeIndex.sync="activeIndex" removePaddingX>
        <template slot="right">
          <b-button
            @click=""
            class=""
            variant="success"
          >导出菜单
          </b-button>
        </template>
      </Tab>
      <ImportMenu v-show="activeIndex === 0"></ImportMenu>
      <ImportMealImage v-show="activeIndex === 1"></ImportMealImage>
    </div>
  </PSidebar>
</template>

<script>
  import ImportMenu from './ImportMenu'
  import ImportMealImage from './ImportMealImage'

  export default {
    components: {
      ImportMenu,
      ImportMealImage
    },
    data() {
      return {
        visible: false,
        tabArr: [
          { text: '导入菜单'},
          { text: '导入餐品图片'}
        ],
        activeIndex: 0,
      }
    },
    watch: {
      visible(newVal) {
        if(!newVal) {
          this.activeIndex = 0
          let initArr = ['importType', 'importProgress', 'fileList', 'importStatus', 'step']
          initArr.map(name => {
            this[name] = this.$options.data()[name]
          })
        }
      }
    },
    methods: {
      closePopup() {
        this.visible = false
      },
    }
  }

</script>

<style lang="scss" scoped>
  .popWrp{
    width: 100%;
    padding-left: 120px;
    padding-right: 120px;
    box-sizing: border-box;
  }
</style>
