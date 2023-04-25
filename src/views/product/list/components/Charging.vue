<template>
  <div class="pt-20">
    <b-form-group
      label="口味加料库"
      label-for="input-default"
      class="px-40 m-0"
    >
      <b-row class="m-0 ">
        <b-col lg="3" md="6" sm="12" class="p-0">
          <b-form-input v-model="kewords" placeholder="请输入口味加料库名称"/>
        </b-col>
        <b-col lg="9" md="6" sm="12" class="pl-40">
          <b-button
            v-ripple.400="'rgba(255, 255, 255, 0.15)'"
            variant="primary"
            class="w-94"
          >
            查询
          </b-button>
          <b-button class="resetBtn w-94 cancel-btn ml-20" variant="outline-primary">重置</b-button>
        </b-col>
      </b-row>
    </b-form-group>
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
        {key: 'name', label: '菜单名称'},
        {key: 'sort', label: '排序'},
        {key: 'createdTime', label: '创建时间'},
        {key: 'actions', label: '操作'},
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
      }
    }
  }

</script>

<style>

</style>
