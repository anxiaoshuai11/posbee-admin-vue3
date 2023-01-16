<template>
  <div class="pb-24">
    <div class="default-card pt-40 pr-52 pb-40 pl-40">
      <div class="d-flex justify-content-between">
        <div class="d-flex align-items-center">
          <b-avatar
            size="4.57rem"
            :src="require('@/assets/images/portrait/small/avatar-s-20.jpg')"
          />
          <div class="ml-16">
            <div class="font-weight-bolder color333">仓山万达大丰收旗舰店</div>
            <div class="mt-8 color999">+1 20492912999</div>
            <div class="mt-8 color999">9999 Buford Hwy NE, Chamblee, GA 30342, USA</div>
          </div>
        </div>
        <div class="d-flex align-items-center">
          <b-button
            v-ripple.400="'rgba(113, 102, 240, 0.15)'"
            variant="flat-primary"
            class="p-0"
          >
            前往编辑
          </b-button>
          <div class="icon"></div>
        </div>
      </div>

      <!--营业时间-->
      <div class="mt-40">
        <div class="font-weight-bolder color333">营业时间</div>
        <div class="mt-16 color999">星期一：00:00 am - 3:00 am/ 04:00 am - 06:00 pm / 10:00 pm - 00:00 am</div>
        <div class="mt-16 color999">星期一：00:00 am - 3:00 am/ 04:00 am - 06:00 pm / 10:00 pm - 00:00 am</div>
        <div class="mt-16 color999">星期一：00:00 am - 3:00 am/ 04:00 am - 06:00 pm / 10:00 pm - 00:00 am</div>
        <div class="mt-16 color999">星期一：00:00 am - 3:00 am/ 04:00 am - 06:00 pm / 10:00 pm - 00:00 am</div>
        <div class="mt-16 color999">星期一：00:00 am - 3:00 am/ 04:00 am - 06:00 pm / 10:00 pm - 00:00 am</div>
        <div class="mt-16 color999">星期一：00:00 am - 3:00 am/ 04:00 am - 06:00 pm / 10:00 pm - 00:00 am</div>
        <div class="mt-16 color999">星期一：00:00 am - 3:00 am/ 04:00 am - 06:00 pm / 10:00 pm - 00:00 am</div>
      </div>
    </div>
  </div>
</template>

<script>

  export default {
    data() {
      return {

      }
    }
  }

</script>

<style lang="scss" scoped>
  .icon{
    width: 1.14rem;
    height: 1.14rem;
    background-color: #D9D9D9;
    cursor: pointer;
    margin-left: 0.28rem;
  }
</style>
