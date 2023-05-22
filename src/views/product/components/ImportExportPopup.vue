<template>
  <PSidebar
    style="background-color: #ffffff"
    :visible.sync="visible"
    title="导入导出"
    :cancelFun="cancelFun"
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
      <div class="d-flex flex-column align-items-center">
        <PDragUpload class="drag-upload"></PDragUpload>
        <div class="mt-40">
          <span>请根据模版格式导入餐品，</span>
          <a href="">下载Excel模版</a>
        </div>
      </div>
      <b-button></b-button>
    </div>
  </PSidebar>
</template>

<script>

  export default {
    data() {
      return {
        visible: true,
        tabArr: [
          { text: '导入菜单'},
          { text: '导入餐品图片'}
        ],
        activeIndex: 0
      }
    },
    methods: {
      cancelFun() {

      }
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
  .drag-upload{
    margin-top: 10vh;
  }
</style>
