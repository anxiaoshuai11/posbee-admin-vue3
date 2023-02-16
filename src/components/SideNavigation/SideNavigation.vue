<template>
  <div
    class="customizer d-none d-md-block pl-32 pt-32"
    :class="{'open': isCustomizerOpen}"
    @click.stop
  >
    <div class="color999 mb-16">目录</div>
    <a href="javascript:void(0);"  v-for="(item, index) in position" :key="index">
      <div
        ref="position"
        class="position color333 mb-16"
        :class="item.active ? 'position-active' : ''"
        @click.stop="scrollToFun(index)"
        >{{item.label}}
      </div>
    </a>
  </div>
</template>

<script>
export default {
  props: {
    //高亮的id
    activeId: {
      type: String,
      default: ''
    }
  },
  data() {
    return {
      isCustomizerOpen: true,
      position: [
        {id: 'takeNum', label: '排队取号消息', active: false},
        {id: 'waitPass', label: '等位过号消息',active: false},
        {id: 'customerCancel', label: '客户取消等位',active: false},
        {id: 'merchantDelete', label: '商家删除等位',active: false},
        {id: 'signIn', label: '已签到消息',active: false},
        {id: 'seat', label: '已入座消息',active: false},
        {id: 'seatTime', label: '入座后消息',active: false},
        {id: 'reply', label: '有回复时消息',active: false},
      ]
    }
  },
  mounted() {
    this.$bus.$on('openSlideNav', () => {
      this.isCustomizerOpen = true
    })
    // document.addEventListener('click', () => {
    //   this.isCustomizerOpen = false
    // })
  },
  watch: {
    activeId(newVal) {
      this.position = this.position.map(item => {
        item.active = false
        if(item.id === newVal) {
          item.active = true
        }
        return item
      })
    }
  },
  methods: {
    scrollToFun(index) {
      this.position = this.position.map((obj, i) => {
        obj.active = false
        if(index === i) {
          let ele = document.getElementById(obj.id)
          window.scrollTo({ top: ele.offsetTop - 80, behavior: "smooth" });
          obj.active = true
        }
        return obj
      })
    }
  }
}
</script>

<style lang="scss">
@import '@core/scss/vue/libs/vue-select.scss';
</style>

<style lang="scss" scoped>
@import '~@core/scss/base/bootstrap-extended/include';
@import '~@core/scss/base/components/variables-dark';
.customizer{
  width: 11.42rem;
}
  .position{
    cursor: pointer;
  }
  .position-active{
    color: #695AFF;
  }
</style>
