<template>
  <div class="default-card p-40 mt-12">
    <div class="color333 font-weight-bolder font-medium-4 mb-40">口味加料库选项</div>
    <b-row>
      <b-col lg="6" md="12" sm="12">
        <b-table
          v-show="sortList.length"
          ref="dragTable"
          class="border-e6e6e6 w-100"
          :items="sortList"
          responsive="lg"
          :fields="tableColumns"
          show-empty
          primary-key="id"
          no-sort-reset
          hover
          :empty-text="$t('tableNoData')"
        >
          <template #cell(sort)="{item}">
            <feather-icon icon="ListIcon" size="24" class="cursor-pointer"/>
          </template>
          <template #cell(option)="{item}">
            <b-form-input v-model="item.option" placeholder="输入选项"/>
          </template>
          <template #cell(price)="{item}">
            <b-input-group
              prepend="$"
              append=""
              class="input-group-merge"
            >
              <b-form-input :disabled="item.disabled" v-model="item.price"  placeholder="" />
            </b-input-group>
          </template>
          <template #cell(actions)="{item, index}">
            <div class="ws-noWrp">
              <b-button variant="flat-primary" class="p-0 ml-20" @click="deleteFun(index)">删除</b-button>
            </div>
          </template>
        </b-table>
      </b-col>
    </b-row>
    <b-button
      class="px-40"
      variant="outline-primary"
      @click="addNewFun">
      添加选项
    </b-button>
  </div>
</template>

<script>
  import {sortTable} from '@/mixins/sortTable'
  export default {
    mixins: [sortTable],
    data() {
      this.tableColumns = [
        {key: 'sort', label: ''},
        {key: 'option', label: '选项'},
        {key: 'price', label: '价格'},
        {key: 'actions', label: '操作'},
      ]
      return {
        sortList: [
          // {id: 1, meal: '1111', price: '30', disabled: false},
        ],
      }
    },
    mounted() {
      this.initSort(this.$refs.dragTable)
    },
    methods: {
      addNewFun() {
        this.sortList.push({
          id: this.sortList.length +  1,
          option: '',
          price: '',
          disabled: false
        })
      },
      deleteFun(index) {
        this.sortList.splice(index, 1)
      }
    }
  }

</script>

<style>

</style>
