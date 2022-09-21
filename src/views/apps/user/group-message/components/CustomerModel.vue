<template>
  <b-modal
    ref="customerModal"
    id="customer-modal"
    title="Customer"
    no-close-on-backdrop
    @hide="hideFun"
    @ok="okFun"
    >
    <b-form-group label="">
      <b-form-checkbox-group
        id="checkbox-group-2"
        v-model="selectedArr"
        name="flavour-2"
        @change=""
      >
        <b-table
          ref="refUserListTable"
          sticky-header
          :items="tableData"
          responsive
          :fields="tableColumns"
          primary-key="id"
          show-empty
          empty-text="No matching records found"
        >
          <template #cell(check)="data">
            <b-form-checkbox :value="data.item.userId"></b-form-checkbox>
          </template>
          <!-- Column: User -->
          <template #cell(username)="data">
            <b-media vertical-align="center" style="align-items: center">
              <template #aside>
                <b-avatar
                  size="32"
                  :src="data.item.avatar"
                  variant="light-primary"
                />
              </template>
              <span>{{ data.item.username }}</span>
            </b-media>
          </template>
        </b-table>
      </b-form-checkbox-group>
    </b-form-group>
  </b-modal>
</template>

<script>
  import {
    BModal,
    BFormGroup,
    BFormCheckboxGroup,
    BFormCheckbox,
    BTable,
    BMedia,
    BAvatar
  } from 'bootstrap-vue'
  import {mapState, mapActions} from 'vuex'
  export default {
    components: {
      BModal,
      BFormGroup,
      BFormCheckboxGroup,
      BFormCheckbox,
      BTable,
      BMedia,
      BAvatar
    },
    props: {
      value: {
        type: Boolean,
        default: false
      },
      newCheckArr: {
        type: Array,
        default: () => {}
      }
    },
    data() {
      return {
        tableColumns: [
          { key: 'check', label: '', width: '50px' },
          { key: 'username', label: 'Name' },
          { key: 'mobile', label: 'Mobile' },
        ],
        //选中的顾客
        selectedArr: []
      }
    },
    computed: {
      ...mapState('user', ['userInfo', 'allCustomerObj']),
      tableData() {
        return this.allCustomerObj.records || []
      }
    },
    watch: {
      value(newVal) {
        if (newVal) {
          this.$refs['customerModal'].show()
        }else {
          this.$refs['customerModal'].hide()
        }
      },
      //接收到最新改变的选中数组
      newCheckArr(newVal, oldVal) {
        if (newVal?.length !== oldVal.length) {
          this.selectedArr = newVal
        }
      }
    },
    mounted(){
      let params = {
        isOpenSms: 'All',
          merchantId: this.userInfo.merchantId,
          pageVO: {
          pageNum: 1,
            pageSize: 10000,
        }
      }
      if (params.isOpenSms === 'All') {
        params.isOpenSms = 2
      } else if (params.isOpenSms === 'Yes') {
        params.isOpenSms = 1
      } else if (params.isOpenSms === 'No') {
        params.isOpenSms = 0
      }
      this.getAllCustomer(params)
    },
    methods: {
      ...mapActions('user', ['getAllCustomer']),
      hideFun(val){
        this.$emit('input', false)
      },
      okFun(){
        this.$emit('ok', this.selectedArr)
      }
    }
  }

</script>

<style>

</style>
