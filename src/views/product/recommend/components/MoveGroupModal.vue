<template>
  <Modal
    v-model="visible"
    title="移动餐品"
    size="lg"
    confirm-text="确认"
    @confirm="submitFun"
    @cancel="visible = false"
  >
    <b-row class="d-flex justify-content-center align-items-center py-40">
      <b-col lg="9" md="10" sm="12">
        <b-row>
          <div class="mealWrp py-12 px-20 d-flex align-items-center justify-content-between">
            <div class="d-flex align-items-center">
              <img src="" alt="">
              <span class="ml-20">{{curItem.name}}</span>
            </div>
            <div>{{priceTextFun()}}</div>
          </div>
        </b-row>
        <b-row class="mt-40">
          <b-col lg="12" md="12" sm="12">
            <div class="mb-8">移动到</div>
            <v-select
              v-model="group"
              :dir="$store.state.appConfig.isRTL ? 'rtl' : 'ltr'"
              label="name"
              :options="groupOption"
              :clearable="false"
              placeholder="一级分组"
            />
          </b-col>
        </b-row>
      </b-col>
    </b-row>
  </Modal>
</template>

<script>
  import {menu_all_list} from '@/api/modules/product'
  import {mapState} from 'vuex'

  export default {
    props: {
      curItem: {
        type: Object,
        default: () => {}
      }
    },
    data() {
      return {
        visible: false,
        group: null,
        groupOption: []
      }
    },
    computed: {
      ...mapState('user', ['merchantDetail'])
    },
    watch: {
      visible(newVal) {
        if(!newVal){
          return
        }
        menu_all_list(this.merchantDetail.merchantId).then(res => {
          this.groupOption = (res || []).map(item => {
            return `${item.name}`
          })
        })
      }
    },
    methods: {
      submitFun() {

      },
      priceTextFun() {
        const {curItem} = this
        if(curItem.priceStrategyType === 2) {
          return  `$${curItem.minPrice} - $${curItem.maxPrice}`
        }else {
          return curItem.basePrice && `$${curItem.basePrice}`
        }
      }
    }
  }

</script>

<style lang="scss" scoped>
  .mealWrp{
    width: 100%;
    background-color: #FBFAFF;
    img{
      width: 40px;
      height: 40px;
    }
  }
</style>
