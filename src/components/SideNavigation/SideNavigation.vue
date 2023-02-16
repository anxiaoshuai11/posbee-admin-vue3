<template>
  <div
    class="customizer d-none d-md-block pl-32 pt-32"
    :class="{'open': isCustomizerOpen}"
    @click.stop
  >
    <div class="color999 mb-16">目录</div>
    <div
      class="position color333 mb-16"
      :class="item.active ? 'position-active' : ''"
      @click.stop="scrollToFun(index)"
      v-for="(item, index) in position"
      :key="index">{{item.label}}
    </div>
  </div>
</template>

<script>
export default {
  data() {
    return {
      isCustomizerOpen: true,
      position: [
        {id: '', label: '排队取号消息', active: false},
        {id: '', label: '等位过号消息',active: false},
        {id: '', label: '客户取消等位',active: false},
        {id: '', label: '商家删除等位',active: false},
        {id: '', label: '已签到消息',active: false},
        {id: '', label: '已入座消息',active: false},
        {id: '', label: '入座后消息',active: false},
        {id: '', label: '有回复时消息',active: false},
      ]
    }
  },
  mounted() {
    this.$bus.$on('openSlideNav', () => {
      this.isCustomizerOpen = true
    })
    document.addEventListener('click', () => {
      this.isCustomizerOpen = false
    })
  },
  methods: {
    scrollToFun(index) {
      this.position = this.position.map((obj, i) => {
        obj.active = false
        if(index === i) {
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
