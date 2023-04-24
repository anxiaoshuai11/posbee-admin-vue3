<template>
  <div class="pt-20">
    <b-row class="m-0 pl-28">
      <b-col lg="2" md="6" sm="12">
        <b-form-group
          label="菜单分组"
          label-for="input-default"
          class="m-0"
        >
          <b-form-input v-model="kewords" placeholder="请输入菜单分组名称"/>
        </b-form-group>
      </b-col>
      <b-col lg="2" md="6" sm="12">
        <b-form-group
          label="价格策略"
          label-for="input-default"
          class="m-0"
        >
          <v-select
            v-model="strategy"
            :dir="$store.state.appConfig.isRTL ? 'rtl' : 'ltr'"
            label="label"
            :options="strategyOption"
            :clearable="false"
          />
        </b-form-group>
      </b-col>
      <b-col lg="8" md="12" sm="12">
        <b-form-group
          label="库存"
          label-for="input-default"
          class="m-0"
        >
          <b-row class="p-0">
            <b-col lg="3" md="6" sm="12" class="">
              <v-select
                v-model="inventory"
                :dir="$store.state.appConfig.isRTL ? 'rtl' : 'ltr'"
                label="label"
                :options="inventoryOption"
                :clearable="false"
              />
            </b-col>
            <b-col lg="6" md="6" sm="12" class="pl-40">
              <b-button
                v-ripple.400="'rgba(255, 255, 255, 0.15)'"
                variant="primary"
                class="w-94"
              >查询
              </b-button>
              <b-button class="resetBtn w-94 cancel-btn ml-20" variant="outline-primary">重置</b-button>
            </b-col>
          </b-row>
        </b-form-group>
      </b-col>
    </b-row>
    <b-table
      class="mt-40"
      :items="tableData"
      responsive="lg"
      :fields="tableColumns"
      show-empty
      primary-key="id"
      no-sort-reset
      :sort-by.sync="sortBy"
      :sort-desc.sync="sortDesc"
      hover
      :empty-text="$t('tableNoData')"
    >
      <template v-slot:head(check)="{item}">
        <b-form-checkbox  v-model="isCheckAll" @change="checkAllChange"></b-form-checkbox>
      </template>
      <template #cell(check)="{item}">
        <b-form-checkbox-group v-model="selectedArr" @change="checkboxChangeFun">
          <b-form-checkbox :value="item.id"></b-form-checkbox>
        </b-form-checkbox-group>
      </template>
      <template #cell(createTime)="{item}">
        <div class="ws-noWrp">
          <div class="color333">{{item.createdTime}}</div>
        </div>
      </template>
      <template v-slot:head(actions)="{item}">
        <div class="d-flex justify-content-between">
          <span>操作</span>
          <TableSet
            size="18"
            :headerType="1"
            :defaultColumns="defaultColumns"
            @change="tableHeaderChange">
          </TableSet>
        </div>
      </template>
      <template #cell(actions)="{item}">
        <b-button variant="flat-primary" class="p-0" @click="">使用情况</b-button>
        <b-button variant="flat-primary" class="p-0 ml-24" @click="">编辑</b-button>
        <b-button variant="flat-primary" class="p-0 ml-24" @click="">删除</b-button>
      </template>
    </b-table>
    <Pagination
      :tableData="tableData"
      :totalRows="totalRows"
      @pagination="(val) => {}"
    />
  </div>
</template>

<script>

  export default {
    data() {
      this.tableColumns = [
        { key: 'check', label: '', width: '50px' },
        {key: 'name', label: '餐品图片'},
        {key: 'sort', label: '餐品'},
        {key: 'price', label: '价格'},
        {key: 'inventoryToday', label: '今日库存'},
        {key: 'inventory', label: '今日可用库存'},
        {key: 'shortcutKey', label: '快捷键'},
        {key: 'createdTime', label: '创建时间'},
        {key: 'actions', label: '操作'},
      ]
      this.strategyOption = [
        {label: '所有', value: 0},
        {label: '单规格价格', value: 1},
        {label: '多规格价格', value: 2},
        {label: '特定时间价格', value: 3},
      ]
      this.inventoryOption = [
        {label: '所有', value: 0},
        {label: '有货，不限库存', value: 1},
        {label: '有货，限库存', value: 2},
        {label: '特定时间价格', value: 3},
      ]
      return  {
        kewords: '',
        tableData: [
          {id: 1, name: '111', sort: 1, createdTime: Date.now()},
          {id: 2, name: '111', sort: 1, createdTime: Date.now()},
          {id: 3, name: '111', sort: 1, createdTime: Date.now()},
        ],
        totalRows: 0,
        //选中
        selectedArr: [],
        //排序类型
        sortBy: 'creatTime',
        //默认降序
        sortDesc: true,
        defaultColumns: [],
        //价格策略
        strategy: {label: '所有', value: 0},
        //库存
        inventory: {label: '所有', value: 0},
      }
    },
    computed: {
      isCheckAll: {
        get() {
          const {tableData, selectedArr} = this
          return tableData.length && selectedArr.length === tableData?.length
        },
        set(val) {
          if (val) {
            this.selectedArr = this.tableData.map(item => {
              return item.id
            })
          }
        }
      }
    },
    mounted() {

    },
    methods: {
      checkAllChange(val) {
        //取消全选的时候清除selectedArr
        if (!val) {
          this.selectedArr = []
        }
      },
      paginationFun(val) {

      },
      checkboxChangeFun() {
        console.log('===this',this.selectedArr)
      },
      tableHeaderChange() {

      }
    }
  }

</script>

<style>

</style>
