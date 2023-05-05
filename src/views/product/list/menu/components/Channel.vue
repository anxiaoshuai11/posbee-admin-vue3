<template>
  <!--点餐渠道-->
  <div class="default-card p-40 mt-12" id="menuChannel">
    <div class="color333 font-weight-bolder font-medium-4 mb-40 ">点餐渠道</div>
    <b-row class="m-0 p-0">
      <b-col lg="12" md="12" sm="12">
        <b-form-checkbox
          v-model="channelSelected"
          v-for="(item) in channelOptions"
          :key="item.id"
          :value="item.id"
          @change="channelChangeFun"
        >
          {{item.name}}
        </b-form-checkbox>
      </b-col>
    </b-row>
    <b-row class="m-0 p-0">
      <b-col lg="12" md="12" sm="12" class="d-flex pl-40 mt-20">
        <b-form-checkbox
          class="mr-20"
          v-model="modeSelected"
          v-for="(item) in modeOptions"
          :key="item.id"
          :value="item.id"
          @change="modeChangeFun"
        >
          {{item.name}}
        </b-form-checkbox>
      </b-col>
    </b-row>
  </div>
</template>

<script>
  import {menu_channel} from '@/api/modules/recommend'
  import {mapState} from 'vuex'

  export default {
    data() {
      return {
        //服务端返回的渠道数据
        channelArr: [],
        channelSelected: 1,
        modeSelected: [],
      }
    },
    computed: {
      ...mapState('user', ['merchantDetail']),
      channelOptions() {
        this.channelSelected = this.channelArr[0]?.id
        return this.channelArr.map(item => {
          return {
            id: item.id,
            name: item.name
          }
        })
      },
      modeOptions() {
        this.modeSelected = this.channelArr[0]?.list.map(item => {
          return item.id
        })
        return this.channelArr[0]?.list
      },
      //勾选的渠道ids，用于表单提交
      channelIds() {
        if(this.channelSelected) {
          return [this.channelSelected, ...this.modeSelected]
        }
      }
    },
    mounted() {
      menu_channel(this.merchantDetail.merchantId).then(res => {
        this.channelArr = res
      })
    },
    methods: {
      channelChangeFun(val) {
        if(val){
          this.modeSelected = this.channelArr[0]?.list.map(item => {
            return item.id
          })
        }else {
          this.modeSelected = []
        }
      },
      modeChangeFun(val) {
        if(val.length) {
          this.channelSelected = this.channelArr[0]?.id
        }else {
          this.channelSelected = 0
        }
      }
    }
  }

</script>

<style>

</style>
