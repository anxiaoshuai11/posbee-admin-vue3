<template>
  <div class="default-card p-40 mt-12">
    <div class="color333 font-weight-bolder font-medium-4 mb-40">口味加料库选项</div>
    <b-row>
      <b-col lg="6" md="12" sm="12">
        <b-table
          v-show="optionList.length"
          ref="dragTable"
          class="border-e6e6e6 w-100"
          :items="optionList"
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
          <template #cell(name)="{item}">
            <b-form-input v-model="item.name" placeholder="输入选项"/>
          </template>
          <template #cell(price)="{item}">
            <b-input-group
              prepend="$"
              append=""
              class="input-group-merge"
            >
              <b-form-input
                type="number"
                v-model="item.price"
                placeholder="价格" />
            </b-input-group>
          </template>
          <template #cell(actions)="{item, index}">
            <div class="ws-noWrp">
              <b-button
                variant="flat-primary"
                class="p-0 ml-20"
                @click="deleteFun(index)"
              >删除
              </b-button>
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
  import {mapState} from 'vuex'

  export default {
    props: {
      initData: {
        type: Object,
        default: () => {}
      }
    },
    mixins: [sortTable],
    data() {
      this.tableColumns = [
        {key: 'sort', label: ''},
        {key: 'name', label: '选项'},
        {key: 'price', label: '价格'},
        {key: 'actions', label: '操作'},
      ]
      return {
        optionList: [],
      }
    },
    computed: {
      ...mapState('user', ['merchantDetail']),
    },
    watch: {
      initData(newVal) {
        this.optionList = newVal.optionList || []
      }
    },
    mounted() {
      this.initSort(this.$refs.dragTable)
    },
    methods: {
      resetData() {
        Object.assign(this.$data, this.$options.data())
      },
      addNewFun() {
        this.optionList.push({
          sort: this.optionList.length + 1,
          name: '',
          price: '',
          isDelete: 0,
          merchantId: this.merchantDetail.merchantId
          // materialId: ''
          //id
        })
      },
      deleteFun(index) {
        this.optionList.splice(index, 1)
      },
    }
  }

</script>

<style>

</style>
