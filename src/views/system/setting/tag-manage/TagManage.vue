<template>
  <div>
    <div class="default-card p-40">
      <b-button variant="primary" size="sm" @click="$refs['AddTagManage'].visible = true">添加标签类别</b-button>
      <div class="w-100 bgFAFAFF pt-32 pl-32 pr-40 pb-32">
        <div class="d-flex justify-content-between">
          <div class="color333">过敏类标签</div>
          <div>
            <b-button variant="flat-primary" class="p-0" @click="">添加选项</b-button>
            <b-button variant="flat-primary" class="p-0 ml-20" @click="">编辑</b-button>
            <b-button variant="flat-primary" class="p-0 ml-20" @click="">上移</b-button>
            <b-button variant="flat-primary" class="p-0 ml-20" @click="">下移</b-button>
          </div>
        </div>
        <div class="d-flex mt-30">
          <div class="tag d-flex align-items-center mr-16" :style="setTagBg('#FF3A3A')">
            <span class="mr-8 font-small-2" style="color: #FF3A3A">鱼类</span>
            <IconCloseSVG size="12" fill="#FF3A3A"></IconCloseSVG>
          </div>
          <div class="tag d-flex align-items-center mr-16" :style="setTagBg('#FF3A3A')">
            <span class="mr-8 font-small-2" style="color: #FF3A3A">鱼类</span>
            <IconCloseSVG size="12" fill="#FF3A3A"></IconCloseSVG>
          </div>
        </div>
      </div>
    </div>
    <AddTagManage ref="AddTagManage"/>
  </div>
</template>

<script>
  import AddTagManage from './components/AddTagModal'
  export default {
    components: {
      AddTagManage
    },
    methods: {
      //hex转rgba
      hex2Rgba(bgColor, alpha = 0.1) {
        let color = bgColor.slice(1); // 去掉'#'号
        let rgba = [
          parseInt("0x" + color.slice(0, 2)),
          parseInt("0x" + color.slice(2, 4)),
          parseInt("0x" + color.slice(4, 6)),
          alpha
        ]
        return "rgba(" + rgba.toString() + ")"
      },
      setTagBg(bgColor) {
        return `background-color: ${this.hex2Rgba(bgColor)};`
      }
    }
  }

</script>

<style lang="scss" scoped>
  .tag{
    padding: 0.28rem 0.57rem;
    border-radius: 0.28rem;
    span{
      line-height: 1.28rem;
    }
  }
</style>
