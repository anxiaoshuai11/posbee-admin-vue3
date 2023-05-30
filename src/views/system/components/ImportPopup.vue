<template>
  <PSidebar
    style="background-color: #ffffff"
    :visible.sync="visible"
    title="多语言导入"
    :cancelFun="closePopup"
  >
    <b-row class="d-flex justify-content-center">
      <b-col lg="10" md="10" sm="12" class="pt-20">
        <div class="d-flex flex-column align-items-center mt-10vh">
          <PDragUpload
            ref="fileUpload"
            folder="uploadExcel/product"
            :fileList.sync="fileList">
            <template slot="upload-text">
              <div class="el-upload__text mt-20">将Excel文件拖到此，或者<em> 点击上传</em></div>
            </template>
          </PDragUpload>
          <div class="mt-40">
            <span class="color999">您可以先导出已存在的语言，然后进行修改后上传。</span>
            <a href="https://s3.us-east-2.amazonaws.com/www.posbee.com/uploadExcel/template/language.xlsx">下载多语言</a>
          </div>
          <b-button class="px-40 mt-90" variant="primary" :disabled="nextDisabled" @click="uploadFun">上传并继续</b-button>
        </div>
      </b-col>
    </b-row>
  </PSidebar>
</template>

<script>

  export default {
    data() {
      return {
        visible: true,
        fileList: []
      }
    },
    computed: {
      nextDisabled() {
        return !(this.fileList[0] && this.fileList[0].hasOwnProperty('name'))
      },
    },
    methods: {
      closePopup() {
        this.visible = false
      },
      uploadFun() {
        this.$bus.$emit('confirmModal', {
          visible: true,
          title: '重要提示',
          content: `上传后将会把已有的语言包替换为最新的内容，请再次确认`,
          confirmCallback: ({hideModal}) => {

          }
        })
      }
    }
  }

</script>

<style lang="scss" scoped>
  .mt-90{
    margin-top: 90px;
  }
  .mt-10vh{
    margin-top: 10vh;
  }
</style>
