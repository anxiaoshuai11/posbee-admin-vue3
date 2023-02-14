<template>
  <Modal
    v-model="visible"
    title="新建标签分类"
    noCloseOnBackdrop
    size="lg"
    @confirm="submitFun"
    @cancel="visible = false"
  >
    <validation-observer
      ref="tagRules"
      tag="form"
    >
      <b-row class="mb-20">
        <b-col lg="12" md="12" sm="12">
          <b-form-group label="标签分类">
            <validation-provider
              #default="{ errors }"
              name="标签分类"
              vid="classification"
              rules="required"
            >
              <b-input-group :class="errors.length > 0 ? 'is-invalid' : null">
                <b-form-input v-model="categoryName" :disabled="disableCategory" placeholder="请输入分类名称" />
              </b-input-group>
              <small class="text-danger">{{ errors[0] }}</small>
            </validation-provider>
          </b-form-group>
          <b-form-group label="标签选项">
            <div v-for="(item, index) in tagArr" :key="index" class="d-flex align-items-center mb-16">
              <div class="tag d-flex align-items-center" style="width: 80%">
                <b-form-input v-model="item.tag" placeholder="标签" />
                <img class="tag-add" src="../../../../../assets/image/common/icon-add.svg" alt="" @click="addNewTagFun">
                <img class="tag-close" src="../../../../../assets/image/common/icon-close.svg" @click="deleteTagFun(index)" alt="">
              </div>
              <div class="ml-20">
                <img
                  class="moveImg"
                  v-if="index === 0"
                  src="../../../../../assets/image/common/icon-disable-move-top.svg" alt="">
                <img
                  class="moveImg"
                  v-else
                  @click="moveTopFun(index)"
                  src="../../../../../assets/image/common/icon-move-top.svg" alt="">
              </div>
              <div class="ml-16">
                <img
                  class="moveImg"
                  v-if="index === tagArr.length - 1"
                  src="../../../../../assets/image/common/icon-disable-move-bottom.svg" alt="">
                <img
                  class="moveImg"
                  v-else
                  @click="moveBottomFun(index)"
                  src="../../../../../assets/image/common/icon-move-bottom.svg" alt="">
              </div>
            </div>
          </b-form-group>
          <b-form-group label="标签框颜色">
            <validation-provider
              #default="{ errors }"
              name="标签框颜色"
              vid="color"
              rules="required"
            >
              <div class="block">
                <el-color-picker v-model="tagColor"></el-color-picker>
              </div>
              <small class="text-danger">{{ errors[0] }}</small>
            </validation-provider>
          </b-form-group>
        </b-col>
      </b-row>
    </validation-observer>
  </Modal>
</template>

<script>
  import {required, email} from '@validations'
  import  {
    creat_tag_category
  } from '@/api/modules/setting'

  export default {
    props: {
      disableCategory: {
        type: Boolean,
        default: false
      },
      categoryText: {
        type: String,
        default: ''
      }
    },
    data() {
      return {
        visible: false,
        categoryName: '',
        tagArr: [
          {tag: ''}
        ],
        //标签颜色
        tagColor: '#695AFF',
      }
    },
    computed: {
      appendVal() {
        return `${this.name.length}/40`
      }
    },
    watch: {
      category(newVal){
        this.$nextTick(() => {
          if(newVal.length > 30){
            this.categoryName = newVal.substring(0, 30)
          }
        })
      },
      categoryText(newVal) {
        this.categoryName = newVal
      }
    },
    created() {

    },
    methods: {
      submitFun() {
        this.$refs['tagRules'].validate().then(success => {
          if (!success) {
            return
          }
          let params = {
            categoryName: this.categoryName,
            color: '',
            merchantId: this.userInfo.merchantId
          }
          creat_tag_category(params).then(res => {

          })
        })
      },
      addNewTagFun() {
        this.tagArr.push({tag: ''})
      },
      deleteTagFun(index) {
        if(this.tagArr.length === 1) {
          return
        }
        if(index) {
          this.tagArr = this.tagArr.filter((item, i) => index !== i)
        }
      },
      moveTopFun(index) {
        let curTag = this.tagArr[index]
        let preTag = this.tagArr[index - 1]
        this.tagArr = this.tagArr.map((item, i) => {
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
        let curTag = this.tagArr[index]
        let nextTag = this.tagArr[index + 1]
        this.tagArr = this.tagArr.map((item, i) => {
          if(index === i) {
            item = nextTag
          }
          if(index + 1 === i){
            item = curTag
          }
          return item
        })
      }
    }
  }

</script>

<style lang="scss" scoped>
  .tag{
    padding: 0.57rem 2.28rem 0.57rem 0.85rem;
    background-color: #FAFAFF;
    &-add{
      width: 1.14rem;
      height: 1.14rem;
      margin-left: 8%;
      cursor: pointer;
      &:hover{
        transform: scale(1.3);
      }
    }
    &-close{
      width: 1.14rem;
      height: 1.14rem;
      margin-left: 8%;
      cursor: pointer;
      &:hover{
        transform: scale(1.3);
      }
    }
  }
  .moveImg{
    width: 0.78rem;
    height: 0.78rem;
    margin: 0;
    cursor: pointer;
    &:hover{
      transform: scale(1.3);
    }
  }
</style>
