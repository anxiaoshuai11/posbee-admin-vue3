<template>
  <el-dialog
    title=""
    :visible.sync="visible"
    width="50%"
    center>
    <div class="title">等位详情页</div>
    <div class="header">
      <div class="fontBold">仓山万达</div>
      <div class="header--item">
        <div class="fontBold">李雷</div>
        <div>(+1)13212332</div>
      </div>
      <div class="header--item">
        <div class="fontBold">A2(3)</div>
        <div>5号桌</div>
      </div>
    </div>
    <div slot="footer" class="dialog-footer">
      <div class="closeBtn" @click="visible = false">关闭</div>
    </div>
  </el-dialog>
</template>

<script>

  export default {
    data() {
      return {
        visible: false
      }
    }
  }

</script>

<style lang="scss" scoped>
  .header {
    width: 100%;
    padding: 0 10%;
    margin-top: 40px;
    &--item{
      display: flex;
      flex-direction: column;
      justify-content: flex-start;
      .fontBold{
        font-weight: 400;
        color: #333333;
      }
      .remark{
        font-weight: 400;
        color: #999999;
      }
    }
  }

  .closeBtn {
    width: 95px;
    height: 36px;
    display: flex;
    justify-content: center;
    align-items: center;
    font-size: 14px;
    border: 1px solid #E6E6E6;
    border-radius: 4px;
  }
  .dialog-footer{
    width: 100%;
    display: flex;
    justify-content: center;
  }
  .title{
    font-size: 24px;
    font-weight: 400;
    color: #333333;
    text-align: center;
  }
</style>
