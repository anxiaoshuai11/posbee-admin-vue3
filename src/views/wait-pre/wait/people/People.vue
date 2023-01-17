<template>
  <div class="default-card p-4">
    <div class="header  d-flex mb-20">
      <div>人数规模名称</div>
      <div>规模前缀</div>
      <div>人数范围</div>
    </div>
    <div class="setWrp" v-for="(item, index) in peopleArr" :key="index">
      <div class="scale pt-16 pr-28 pb-16 pl-20 bgF5F5FA">
        <div class="d-flex">
          <!--人数规模名称-->
          <div class="scale--inputWrp">
            <b-form-input type="text" class="w-112" v-model="item.name" placeholder="人数规模名称"/>
          </div>
          <!--规模前缀-->
          <div class="scale--inputWrp">
            <b-form-input type="text" class="w-112" v-model="item.scale" placeholder="规模前缀"/>
          </div>
          <!--人数范围-->
          <div class="scale--inputWrp d-flex align-items-center">
            <b-form-input type="number" class="w-112" v-model="item.minNum" placeholder="人数范围"/>
            <span class="pl-16 pr-16">—</span>
            <b-form-input type="number" class="w-112" v-model="item.maxNum" placeholder="人数范围"/>
          </div>
          <b-button class="p-0 ml-40" variant="flat-danger"  @click="deleteScaleFun(index)">删除</b-button>
        </div>
      </div>
    </div>
    <div class="mt-20">
      <b-button class="p-0" variant="flat-primary"  @click="addScaleFun">+ 新增规模</b-button>
    </div>
    <div class="mt-40">
      <b-button class="w-95" variant="primary" @click="saveBtn">保存</b-button>
    </div>
    <Modal
      v-model="confirmVisible"
      content=" 是否确认要删除该人数规模？"
      modalType="confirm"
      @confirm="confirmFun"
      @cancel="confirmVisible = false">
    </Modal>
  </div>
</template>

<script>
  import Modal from '@/components/Modal/Modal'
  export default {
    components: {
      Modal
    },
    data() {
      return{
        peopleArr: [
          {name: 'small', scale: 'A', minNum: 1, maxNum: 2},
          {name: 'medium', scale: 'B', minNum: 3, maxNum: 4},
          {name: 'large', scale: 'C', minNum: 6, maxNum: 8},
        ],
        confirmVisible: false,
        curIndex: 0
      }
    },
    methods: {
      addScaleFun() {
        const {peopleArr} = this
        let obj = {
          name: '',
          scale: '',
          minNum: '',
          maxNum: ''
        }
        if(this.peopleArr.length > 0) {
          let lastObj = this.peopleArr[peopleArr.length  - 1]
          obj.minNum = Number(lastObj.maxNum) ? Number(lastObj.maxNum) + 1 : ''
        }
        this.peopleArr.push(obj)
      },
      confirmFun() {
        this.peopleArr = this.peopleArr.filter((item, i) =>  {
          if(this.curIndex !==  i) {
            return item
          }
        })
        this.confirmVisible = false
      },
      deleteScaleFun(index) {
        this.curIndex = index
        this.confirmVisible = true
      },
      saveBtn() {

      }
    }
  }

</script>

<style lang="scss" scoped>
  .header {
    div {
      width: 13rem;
      color: #333333;
      font-weight: bolder;
    }
  }
  .scale{
    /*max-width: 44.14rem;*/
    display: inline-block;
    border-radius: 0.28rem;
    &--inputWrp{
      min-width: 11.7rem;
    }
  }
  .setWrp ~ .setWrp{
    margin-top: 1.42rem;
  }
</style>
