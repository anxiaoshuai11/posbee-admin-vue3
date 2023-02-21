<template>
  <div class="pt-sm-12 pl-sm-20 pr-sm-20 pb-sm-32">
    <div v-for="(item, index) in peopleArr" :key="index">
      <div class="bgF5F5FA pt-sm-12 pl-sm-20 pr-sm-20 pb-sm-32">
        <!--人数规模名称-->
        <div class="mb-sm-12 font-weight-bolder">{{$t('namePopulationSize')}}</div>
        <b-form-input type="text" class="w-100 mb-sm-16" v-model="item.tableName" :placeholder="$t('namePopulationSize')"/>
        <!--规模前缀-->
        <div class="mb-sm-12 font-weight-bolder">{{$t('scalePrefix')}}</div>
        <!--规模前缀-->
        <b-form-input type="text" class="w-100 mb-sm-16" v-model="item.serialName" :placeholder="$t('scalePrefix')"/>
        <!--人数范围-->
        <div class="mb-sm-12 font-weight-bolder">{{$t('numberRange')}}</div>
        <!--人数范围-->
        <div class="w-100 d-flex align-items-center mb-sm-16">
          <!--人数范围-->
          <b-form-input type="number" class="w-50" v-model="item.minNum" :placeholder="$t('numberRange')"/>
          <span class="pl-sm-16 pr-sm-16">—</span>
          <!--人数范围-->
          <b-form-input type="number" class="w-50" v-model="item.maxNum" :placeholder="$t('numberRange')"/>
        </div>
      </div>
      <b-button
        v-ripple.400="'rgba(234, 84, 85, 0.15)'"
        variant="outline-danger"
        class="w-100 mt-sm-12 mb-sm-20"
        @click="deleteScaleFun(index)"
      >
        {{$t('delete')}}
      </b-button>
    </div>
    <div class="mt-20">
      <!--新增规模-->
      <b-button class="p-0" variant="flat-primary"  @click="addScaleFun">+ {{$t('newScale')}}</b-button>
    </div>
    <div class="mt-40">
      <!--保存-->
      <b-button class="w-95" variant="primary" @click="saveBtn">{{$t('save')}}</b-button>
    </div>
  </div>
</template>

<script>
  import {
    wait_setting_party
  } from '@/api/modules/wait'
  import {mapState} from 'vuex'
  export default {
    props: {
      peopleSet: {
        type: Array,
        default: () => []
      }
    },
    data() {
      return {
        peopleArr: []
      }
    },
    computed: {
      ...mapState('user', ['userInfo'])
    },
    watch: {
      peopleSet: {
        handler(newVal) {
          this.peopleArr = JSON.parse(JSON.stringify(newVal))
        },
        immediate: true
      }
    },
    methods: {
      addScaleFun() {
        const {peopleArr} = this
        let obj = {
          tableName: '',
          serialName: '',
          minNum: '',
          maxNum: ''
        }
        if(this.peopleArr.length > 0) {
          let lastObj = this.peopleArr[peopleArr.length  - 1]
          obj.minNum = Number(lastObj.maxNum) ? Number(lastObj.maxNum) + 1 : ''
        }
        this.peopleArr.push(obj)
      },
      deleteScaleFun(index) {
        this.$bus.$emit('confirmModal', {
          visible: true,
          content: this.$t('confirm.deleteNumberRange'),
          confirmCallback: () => {
            this.peopleArr = this.peopleArr.filter((item, i) => index !==  i)
            this.$bus.$emit('confirmModal', {
              visible: false
            })
          }
        })
      },
      saveBtn() {
        let params = {
          merchantId: this.userInfo.merchantId,
          partyTypeList: [
            ...this.peopleArr
          ]
        }
        wait_setting_party(params).then(() => {
          this.$message.success()
        })
      }
    }
  }

</script>

<style lang="scss" scoped>

</style>
