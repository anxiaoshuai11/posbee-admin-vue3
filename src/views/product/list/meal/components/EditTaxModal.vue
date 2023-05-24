<template>
  <Modal
    v-model="visible"
    title="批量修改税"
    size="lg"
    confirm-text="确认"
    @confirm="submitFun"
    @cancel="visible = false"
  >
    <b-row class="d-flex justify-content-center my-40">
      <b-col lg="9" md="10" sm="12">
        <div class="mb-20">已选餐品</div>
        <vue-perfect-scrollbar
          :settings="{maxScrollbarLength: 150}"
          class="h-24vh bg-FAFAFA"
        >
          <div class="p-28 h-24vh">
            <b-form-checkbox-group v-model="mealIds" class="d-flex flex-column">
              <b-form-checkbox class="mb-28" :value="item.mealId" v-for="item in checkedList" :key="item.mealId">
                <span>{{item.name}}</span>
                <span v-if="item.taxExtendEnable">（税继承父级）</span>
              </b-form-checkbox>
            </b-form-checkbox-group>
          </div>
        </vue-perfect-scrollbar>
        <div class="mt-20 color999">*餐品的税设置如果为继承父级，如果选择的选项与父级的不一致，则点击确认后会将对应的餐品的税设置调整为独立配置。</div>
      </b-col>
    </b-row>
    <b-row class="d-flex justify-content-center">
      <b-col lg="9" md="10" sm="12">
        <div class="mb-20">税</div>
        <vue-perfect-scrollbar
          :settings="{maxScrollbarLength: 150}"
          class="h-24vh"
        >
          <div class="bg-FAFAFA p-28 h-24vh">
            <b-form-checkbox-group v-model="taxIds" class="d-flex flex-column">
              <b-form-checkbox class="mb-28" :value="item.taxId" v-for="item in taxList" :key="item.taxId">
                {{item.taxName}}({{item.taxRate}}%)
              </b-form-checkbox>
            </b-form-checkbox-group>
          </div>
        </vue-perfect-scrollbar>
      </b-col>
    </b-row>
  </Modal>
</template>

<script>
  import {
    meal_all,
    meal_barch_update_tax,
    paymant_setting_tax
  } from '@/api/modules/product'
  import {mapState} from 'vuex'

  export default {
    props: {
      tableChecked: {
        type: Array,
        default: () => []
      }
    },
    data() {
      return {
        visible: false,
        checkedList: [],
        mealIds: [],
        taxList: [],
        taxIds: []
      }
    },
    computed: {
      ...mapState('user', ['merchantDetail'])
    },
    watch: {
      visible(newVal) {
        if(!newVal){
          Object.assign(this.$data, this.$options.data())
          return
        }
        this.mealIds = [...this.tableChecked]
        meal_all({
          mealName: '',
          merchantId: this.merchantDetail.merchantId
        }).then(res => {
          this.checkedList = this.tableChecked.map(id => {
            return res.find(item => item.mealId === id)
          })
        })
        paymant_setting_tax({
          merchantId: this.merchantDetail.merchantId
        }).then(res => {
          this.taxList = res.taxListMap[res.taxType]
        })
      }
    },
    methods: {
      submitFun({showSubmitLoading}) {
        showSubmitLoading(true)
        meal_barch_update_tax({
          mealIds: this.mealIds,
          merchantId: this.merchantDetail.merchantId,
          taxIds: this.taxIds
        }).then(res => {
          this.$message.success()
          this.visible = false
          showSubmitLoading(false)
        }).catch(err => {
          showSubmitLoading(false)
        })
      }
    }
  }

</script>

<style lang="scss" scoped>
  .h-24vh{
    width: 100%;
    height: 24vh;
  }
</style>
