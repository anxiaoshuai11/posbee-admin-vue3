<template>
  <el-dialog
    class="detail"
    title=""
    :visible.sync="visible"
    width="59%"
    center>
    <div class="title">等位详情页</div>
    <div class="detail--header">
      <div class="detail--header--item fontBold">仓山万达</div>
      <div class="detail--header--item">
       <div>
         <div class="fontBold">李雷</div>
         <div>(+1)13212332</div>
       </div>
      </div>
      <div class="detail--header--item">
        <div>
          <div class="fontBold">A2(3)</div>
          <div>5号桌</div>
        </div>
      </div>
    </div>
    <div class="detail--contentWrp">
      <div class="detail--contentWrp--content">
        <div class="itemWrp">
          <div class="itemWrp-title">订单状态</div>
          <div class="itemWrp-text">等位中给</div>
        </div>
        <div class="itemWrp">
          <div class="itemWrp-title">订单单号</div>
          <div class="itemWrp-text">122212121121 </div>
        </div>
        <div class="itemWrp">
          <div class="itemWrp-title">到店时间</div>
          <div class="itemWrp-text flex-column">
            <div>07:58:11  PM </div>
            <div>2022-12-31</div>
          </div>
        </div>
        <div class="itemWrp">
          <div class="itemWrp-title">等待/预估时长</div>
          <div class="itemWrp-text flex-column">
            <div>01 时 45 分 33 秒</div>
            <div>10-20 分钟</div>
          </div>
        </div>
        <div class="itemWrp">
          <div class="itemWrp-title">来源渠道</div>
          <div class="itemWrp-text">线上取号</div>
        </div>
        <div class="itemWrp">
          <div class="itemWrp-title">到店方式</div>
          <div class="itemWrp-text">自主到店</div>
        </div>
        <div class="itemWrp">
          <div class="itemWrp-title">到达状态</div>
          <div class="itemWrp-text">全部到达</div>
        </div>
        <div class="itemWrp">
          <div class="itemWrp-title">订单类型</div>
          <div class="itemWrp-text">等位订单</div>
        </div>
        <div class="itemWrp">
          <div class="itemWrp-title">客户备注</div>
          <div class="itemWrp-text">不要辣</div>
        </div>
        <div class="itemWrp">
          <div class="itemWrp-title">商家备注</div>
          <div class="itemWrp-text">客户要自带酒水</div>
        </div>
        <div class="itemWrp">
          <div class="itemWrp-title">签到时间</div>
          <div class="itemWrp-text">—</div>
        </div>
        <div class="itemWrp">
          <div class="itemWrp-title">过号时间</div>
          <div class="itemWrp-text">—</div>
        </div>
        <div class="itemWrp">
          <div class="itemWrp-title">恢复等位时间</div>
          <div class="itemWrp-text">—</div>
        </div>
        <div class="itemWrp">
          <div class="itemWrp-title"></div>
          <div class="itemWrp-text"></div>
        </div>
        <div class="itemWrp" style="width: 100%;">
          <div class="itemWrp-title" style="width: 15%;">标签</div>
          <div class="itemWrp-text">
            <div class="itemWrp-text-tag">New</div>
          </div>
        </div>
      </div>
    </div>
    <div slot="footer" class="dialog-footer">
      <el-button class="closeBtn"  @click="visible = false">关闭</el-button>
      <!--<b-button-->
        <!--v-ripple.400="'rgba(113, 102, 240, 0.15)'"-->
        <!--variant="outline-primary"-->
        <!--class="closeBtn"-->

      <!--&gt;-->
        <!--关闭-->
      <!--</b-button>-->
    </div>
  </el-dialog>
</template>

<script>

  export default {
    data() {
      return {
        visible: true
      }
    }
  }

</script>

<style lang="scss" scoped>
  .detail{
    &--header {
      width: 100%;
      padding: 0 10%;
      margin-top: 40px;
      display: flex;
      &--item{
        width: 33%;
        display: flex;
        flex-direction: column;
        justify-content: center;
        align-items: center;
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
    &--contentWrp{
      width: 100%;
      margin-top: 20px;
      padding: 0 11%;
      &--content{
        width: 100%;
        display: flex;
        flex-wrap: wrap;
        border: 1px solid #e6e6e6;
        .itemWrp{
          width: 50%;
          display: flex;
          justify-content: flex-start;
          &-title{
            width: 30%;
            background-color: #F5F5FA;
            display: flex;
            justify-content: flex-end;
            align-items: center;
            border-right:1px solid #e6e6e6;
            padding: 12px 16px 12px 0;
            color: #999999;
            font-size: 14px;
            line-height: 24px;
            font-weight: 400;
          }
          &-text{
            display: flex;
            justify-content: flex-start;
            align-items: center;
            padding: 12px 0 12px 20px;
            color: #333333;
            line-height: 24px;
            font-weight: 400;
            &-tag{
              padding: 4px 15px;
              border-radius: 20px;
              background-color: #695AFF;
              font-size: 12px;
              line-height: 17px;
              color: #FFFFFF;
            }
          }
          .flex-column{
            flex-direction: column;
            align-items: flex-start;
          }
          &:nth-child(n + 3){
            border-top: 1px solid #e6e6e6;
          }
          &:nth-child(2n){
            border-left: 1px solid #e6e6e6;
          }
        }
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
    margin-bottom: 80px;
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
