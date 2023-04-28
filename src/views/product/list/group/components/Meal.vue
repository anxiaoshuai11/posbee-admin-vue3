<template>
  <div class="default-card mt-12 p-40">
    <div class="color333 font-weight-bolder font-medium-4 mb-40">餐品</div>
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
          <template #cell(meal)="{item}">
            <b-form-input v-model="item.meal" placeholder="输入餐品名称"/>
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
              <b-button variant="flat-primary" class="p-0" @click="deleteFun">查看</b-button>
              <b-button variant="flat-primary" class="p-0 ml-20" @click="deleteFun(index)">删除</b-button>
            </div>
          </template>
        </b-table>
      </b-col>
    </b-row>
    <b-button
      class="px-40"
      variant="outline-primary"
      @click="addNewMealFun">
      添加新餐品
    </b-button>
    <b-button
      class="px-40 ml-32"
      variant="outline-primary"
      @click="addMealModalFun('添加已有餐品')">
      添加已有餐品
    </b-button>
    <b-button
      v-show="sortList.length"
      class="px-40 ml-32"
      variant="outline-primary"
      @click="addMealModalFun('复制已有餐品')">
      复制已有餐品
    </b-button>
    <CopyMealModal ref="SelectMealModal" :modalTitle="modalTitle"></CopyMealModal>
  </div>
</template>

<script>
  import {sortTable} from '@/mixins/sortTable'
  import CopyMealModal from '../../../components/CopyMealModal'
  export default {
    components: {
      CopyMealModal
    },
    mixins: [sortTable],
    data() {
      this.tableColumns = [
        {key: 'sort', label: ''},
        {key: 'meal', label: '餐品'},
        {key: 'price', label: '价格'},
        {key: 'actions', label: '操作'},
      ]
      return {
        sortList: [
          // {id: 1, meal: '1111', price: '30', disabled: false},
        ],
        modalTitle: '添加已有餐品'
      }
    },
    mounted() {
      this.initSort(this.$refs.dragTable)
    },
    methods: {
      deleteFun(index) {
        this.sortList.splice(index, 1)
      },
      addNewMealFun() {
        this.sortList.push({
          id: this.sortList.length +  1,
          meal: '',
          price: '',
          disabled: false
        })
      },
      addMealModalFun(modalTitle) {
        this.modalTitle = modalTitle
        this.$refs.SelectMealModal.visible = true
      }
    }
  }

</script>

<style>

</style>
