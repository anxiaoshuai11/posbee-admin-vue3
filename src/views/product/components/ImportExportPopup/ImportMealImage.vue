<template>
  <section>
    <div class="d-flex flex-column justify-content-center mt-20vh" v-if="step === 1">
      <PDragUpload class="m-auto" ref="fileUpload" type="image" folder="uploadExcel/product" :fileList.sync="fileList"></PDragUpload>
      <div class="d-flex justify-content-center color999 mt-20">支持图片格式：JPG、BMP、PNG、GIF，文件大小：5MB以下</div>
    </div>
    <b-row v-if="step === 2">
      <b-col lg="10" md="12" sm="12">
        <b-row>
          <b-col class="d-flex align-items-center">
            <div class="font-weight-bolder">导入餐品图片：2</div>
            <b-badge variant="light-success ml-20">正确：1</b-badge>
            <b-badge variant="light-danger ml-20">错误：1</b-badge>
          </b-col>
          <b-col>
            <b-button class="cancel-btn" variant="outline-primary">
              <feather-icon icon="PlusIcon" size="14"/>
              <span class="ml-8">继续上传</span>
            </b-button>
          </b-col>
        </b-row>
      </b-col>
    </b-row>
  </section>
</template>

<script>

  export default {
    data() {
      return {
        fileList: [],
        step: 2
      }
    }
  }

</script>

<style lang="scss" scoped>
  .mt-20vh{
    margin-top: 20vh;
  }
</style>
