<template>
  <section>
    <div class="d-flex flex-column justify-content-center mt-20vh">
      <PDragUpload class="m-auto" ref="fileUpload" type="image" folder="uploadExcel/product" :fileList.sync="fileList"></PDragUpload>
      <div class="d-flex justify-content-center color999 mt-20">支持图片格式：JPG、BMP、PNG、GIF，文件大小：5MB以下</div>
    </div>
    <div>
      <b-row>
        <b-col class="d-flex">
          <div>导入餐品图片：2</div>
          <b-badge variant="light-success ml-20">正确：1</b-badge>
          <b-badge variant="light-danger ml-20">错误：1</b-badge>
        </b-col>
      </b-row>
    </div>
  </section>
</template>

<script>

  export default {
    data() {
      return {
        fileList: []
      }
    }
  }

</script>

<style lang="scss" scoped>
  .mt-20vh{
    margin-top: 20vh;
  }
</style>
