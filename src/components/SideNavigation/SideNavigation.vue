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
        >
        <div v-if="item.secondTitle" class="secondTitle">{{item.label}}</div>
        <div v-else>{{item.label}}</div>
      </div>
    </a>
  </div>
</template>

<script>
export default {
  props: {
    //高亮的id
    positionId: {
      type: String,
      default: ''
    },
    positionArr: {
      type: Array,
      default: () => []
    }
  },
  data() {
    return {
      isCustomizerOpen: true,
      position: [
        // {id: 'takeNum', label: '排队取号消息', active: false},
      ],
      isScroll: false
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
    positionId(newVal) {
      if(this.scrollTo) {
        return
      }
      this.position = this.position.map(item => {
        item.active = false
        if(item.id === newVal) {
          item.active = true
        }
        return item
      })
    },
    positionArr: {
      handler(newVal) {
        this.position = newVal
      },
      immediate: true
    }
  },
  methods: {
    scrollToFun(index) {
      this.position = this.position.map((obj, i) => {
        obj.active = false
        if(index === i) {
          this.scrollTo = true
          setTimeout(() => {
            this.scrollTo = false
          }, 500)
          let ele = document.getElementById(obj.id)
          window.scrollTo({ top: ele.offsetTop - 100, behavior: "smooth" });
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
  .secondTitle{
    padding-left: 1.1rem;
  }
</style>
