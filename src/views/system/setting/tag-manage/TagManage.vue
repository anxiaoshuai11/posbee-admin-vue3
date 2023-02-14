<template>
  <div>
    <div class="default-card p-40">
      <b-button class="mb-32" variant="primary" size="sm" @click="$refs['ActionTagModal'].visible = true">添加标签类别</b-button>
      <div class="w-100 bgFAFAFF pt-32 pl-32 pr-40 pb-32 mb-12" v-for="(item, index) in categoryArr" :key="index">
        <div class="d-flex justify-content-between">
          <div class="color333">{{item.categoryName}}</div>
          <div>
            <b-button variant="flat-primary" class="p-0" @click="tagFun(item, true)">添加选项</b-button>
            <b-button variant="flat-primary" class="p-0 ml-20" @click="tagFun(item, false)">编辑</b-button>
            <b-button v-if="index > 0" variant="flat-primary" class="p-0 ml-20" @click="moveTopFun(index)">上移</b-button>
            <b-button v-if="index < categoryArr.length - 1" variant="flat-primary" class="p-0 ml-20" @click="moveBottomFun(index)">下移</b-button>
          </div>
        </div>
        <div class="d-flex mt-30">
          <div class="tag d-flex align-items-center mr-16" :style="setTagBg(item.color)">
            <span class="mr-8 font-small-2" :style="`color: ${item.color}`">鱼类</span>
            <div @click="deleteTagFun(item)">
              <IconCloseSVG size="12" :fill="item.color"></IconCloseSVG>
            </div>
          </div>
        </div>
      </div>
    </div>
    <ActionTagModal
      ref="ActionTagModal"
      :disableCategory="disableCategory"
      :categoryText="categoryText"/>
    <Modal
      v-model="confirmVisible"
      :content="deleteTip"
      size="md"
      modalType="confirm"
      @confirm="confirmFun"
      @cancel="confirmVisible = false">
    </Modal>
  </div>
</template>

<script>
  import ActionTagModal from './components/ActionTagModal'
  import {mapState} from 'vuex'
  import {
    get_tag_category
  } from '@/api/modules/setting'

  export default {
    components: {
      ActionTagModal
    },
    data() {
      return {
        categoryArr: [
          // {categoryName: '过敏类标签'},
        ],
        disableCategory: false,
        categoryText: '',
        confirmVisible: false,
        curTagObj: {}
      }
    },
    computed: {
      ...mapState('user', ['userInfo']),
      deleteTip() {
        return `是否删除“----”选项`
      }
    },
    mounted() {
      get_tag_category({
        merchantId: this.userInfo.merchantId
      }).then(res => {
        this.categoryArr = res
        console.log("===res", res)
      })
    },
    methods: {
      tagFun(item, disableCategory=false){
        this.disableCategory = disableCategory
        this.categoryText = item.category
        this.$refs['ActionTagModal'].visible = true
      },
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
      },
      moveTopFun(index) {
        let curTag = this.categoryArr[index]
        let preTag = this.categoryArr[index - 1]
        this.categoryArr = this.categoryArr.map((item, i) => {
          if(index - 1 === i){
            item = curTag
          }
          if(index === i) {
            item = preTag
          }
          return item
        })
      },
      moveBottomFun(index) {
        let curTag = this.categoryArr[index]
        let nextTag = this.categoryArr[index + 1]
        this.categoryArr = this.categoryArr.map((item, i) => {
          if(index === i) {
            item = nextTag
          }
          if(index + 1 === i){
            item = curTag
          }
          return item
        })
      },
      confirmFun() {

      },
      deleteTagFun(item) {
        console.log("====", item)
        // this.curTagObj = item
        this.confirmVisible = true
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
