<template>
    <div >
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
        <b-button variant="flat-primary" class="p-0" @click="">编辑</b-button>
        <b-button variant="flat-primary" class="p-0 ml-24" @click="">更多</b-button>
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
export default{
    
    data() {
        this.tableColumns = [
        { key: 'check', label: '', width: '50px' },
        {key: 'createdTime', label: '下单时间'},
        {key: 'sort', label: '单号'},
        {key: 'createdTime1', label: '订单号'},
        {key: 'name', label: '客户信息'},
        {key: 'createdTime2', label: '订单详情'},
        {key: 'createdTime3', label: '总计'},
        {key: 'createdTime4', label: '就餐方式'},
        {key: 'actions', label: '操作'},
      ]
        return {
            tableData: [
            {id: 1, name: '111', sort: 1, createdTime: Date.now()},
            {id: 2, name: '111', sort: 2, createdTime: Date.now()},
            {id: 3, name: '111', sort: 3, createdTime: Date.now()},
            ],
        };
    },
}

</script>