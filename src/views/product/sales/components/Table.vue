<template>
  <section>
    <b-table
      class="mt-40"
      :items="tableData"
      responsive="lg"
      :fields="tableColumns"
      show-empty
      primary-key="id"
      no-sort-reset
      no-local-sorting
      hover
      :empty-text="$t('tableNoData')"
    >
      <template v-slot:head(check)="{item}">
        <b-form-checkbox  v-model="isCheckAll" @change="checkAllChange"></b-form-checkbox>
      </template>
      <template #cell(check)="{item}">
        <b-form-checkbox v-model="tableChecked" :value="item.id"></b-form-checkbox>
      </template>
      <template #cell(check)="{item}">
        <b-form-checkbox v-model="tableChecked" :value="item.id"></b-form-checkbox>
      </template>
      <template #cell(createTime)="{item}">
        <div>
          <div>{{item.createTime | formatAMPM('hh:mm:ss AM/PM')}}</div>
          <div class="color999">{{item.createTime | formatAMPM('yyyy-MM-dd')}}</div>
        </div>
      </template>
      <template #cell(actions)="{item}">
        <b-button variant="flat-primary" class="p-0" @click="$emit('edit', item)">编辑</b-button>
        <b-button variant="flat-primary" class="p-0 ml-24" @click="deleteFun(item)">删除</b-button>
      </template>
    </b-table>
    <Pagination
      :tableData="tableData"
      :totalRows="totalRows"
      @pagination="paginationFun"
    />
  </section>
</template>

<script>
  import {mapState} from 'vuex'
  import {tableCheck} from '@/mixins/tableCheck'
  import {
    sales_class_page,
    salesclass_remove
  } from '@/api/modules/product'
  import {formatAMPM} from '@/utils/time'

  export default {
    props: {
      kewords: {
        type: [String],
        default: ''
      }
    },
    mixins: [tableCheck],
    filters: {
      formatAMPM
    },
    data() {
      this.tableColumns = [
        {key: 'check', label: ''},
        {key: 'name', label: '销售分类'},
        {key: 'description', label: '描述'},
        {key: 'createTime', label: '创建时间'},
        {key: 'actions', label: '操作'},
      ]
      return {
        tableData: [],
        tableChecked: [],
        totalRows: 0,
        pagination: {
          pageNum: 1,
          pageSize: 10
        },
      }
    },
    computed: {
      ...mapState('user', ['merchantDetail']),
    },
    created() {
      this.salesClassPage()
      this.$bus.$on('salesClassPage', this.salesClassPage)
    },
    beforeDestroy() {
      this.$bus.$off('salesClassPage')
    },
    methods: {
      salesClassPage() {
        let params = {
          condition: {
            isDelete: 0,
            merchantId: this.merchantDetail.merchantId,
            name: this.kewords
          },
          orders:[
            {
              asc: false,
              column: 'createTime'
            }
          ],
          ...this.pagination,
          searchCount: true
        }
        sales_class_page(params).then(res => {
          this.tableData = res.list || []
          this.totalRows = res.total
        })
      },
      paginationFun(val) {
        this.pagination = val
        this.salesClassPage()
      },
      deleteFun(item) {
        this.$bus.$emit('confirmModal', {
          visible: true,
          content: '确认要删除该销售分类？',
          confirmCallback: ({hideModal, showSubmitLoading}) => {
            showSubmitLoading(true)
            salesclass_remove({
              id: item.id,
              merchantId: this.merchantDetail.merchantId
            }).then(res => {
              this.salesClassPage()
              this.$message.success()
              showSubmitLoading(false)
              hideModal()
            })
          }
        })
      }
    }
  }

</script>

<style>

</style>
